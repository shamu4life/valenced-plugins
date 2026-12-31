@file:JvmName("PriorityPeople")

package shamu4life.prioritypeople

import android.app.Notification
import android.app.NotificationManager
import android.content.Intent
import app.valenced.plugins.plugin
import app.valenced.xposed.api.registerNativeMethod
import de.robv.android.xposed.XC_MethodHook
import de.robv.android.xposed.XposedBridge
import de.robv.android.xposed.XposedHelpers
import java.io.File
import java.util.concurrent.ConcurrentHashMap

@Suppress("UNUSED")
val priorityPeople = plugin {
    val unhooks = mutableListOf<XC_MethodHook.Unhook>()

    start {
        val people = People(File(storageDir, "storage.json"))
        /** Tags of alerts to move, from the pushes they came with. */
        val tags = ConcurrentHashMap<String, Kind>()
        var categories: Categories? = null

        /** Runs [block] before the method. If it fails, Discord carries on as if the plugin wasn't there. */
        fun before(block: (XC_MethodHook.MethodHookParam) -> Unit) = object : XC_MethodHook() {
            override fun beforeHookedMethod(param: MethodHookParam) {
                try {
                    block(param)
                } catch (e: Throwable) {
                    log.e("Left an alert alone", e)
                }
            }
        }

        // Discord deletes categories it didn't create. Hooked before they're made, so none are missed.
        val ours = Kind.entries.map { it.category }
        unhooks += XposedBridge.hookMethod(
            NotificationManager::class.java.getDeclaredMethod("deleteNotificationChannel", String::class.java),
            before { if (it.args[0] in ours) it.result = null },
        )

        withAppContext { context -> categories = Categories(context).also { it.create() } }

        // Every push starts here, and says who it's from.
        unhooks += XposedBridge.hookMethod(
            classLoader.loadClass("com.google.firebase.messaging.FirebaseMessagingService")
                .getDeclaredMethod("handleIntent", Intent::class.java),
            before { param ->
                val push = param.args[0] as Intent
                val type = push.getStringExtra("type")
                val channelId = push.getStringExtra("channel_id")
                // Forgets the last answer first, in case the person was removed since.
                if (type != null && channelId != null) tags.remove(type + channelId)
                people.priorityTag(push::getStringExtra)?.let { (tag, kind) -> tags[tag] = kind }
            },
        )

        // Every alert ends here, still in the category Discord chose.
        unhooks += XposedBridge.hookMethod(
            NotificationManager::class.java.getDeclaredMethod(
                "notify", String::class.java, Int::class.javaPrimitiveType, Notification::class.java,
            ),
            before { param ->
                val tag = param.args[0] as String? ?: return@before
                // A call's tag has the time after the channel ID.
                val kind = tags.entries.find { tag.startsWith(it.key) }?.value ?: return@before
                // Android drops alerts for a category that doesn't exist.
                if (categories?.exists(kind) == true)
                    XposedHelpers.setObjectField(param.args[2], "mChannelId", kind.category)
            },
        )

        registerNativeMethod("${manifest.id}.overrides") {
            categories?.overrides() ?: error("Discord isn't ready yet")
        }
        registerNativeMethod("${manifest.id}.open") { args ->
            categories?.open(Kind.entries.first { it.key == args[0] })
            null
        }
    }

    stop {
        unhooks.forEach { it.unhook() }
        unhooks.clear()
    }
}
