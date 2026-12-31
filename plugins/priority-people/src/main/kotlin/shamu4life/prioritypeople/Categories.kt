package shamu4life.prioritypeople

import android.app.NotificationChannel
import android.app.NotificationManager
import android.content.Context
import android.content.Intent
import android.provider.Settings
import org.json.JSONObject

/** The plugin's own notification categories, which Android calls channels. */
internal class Categories(private val context: Context) {
    private val manager = context.getSystemService(NotificationManager::class.java)

    /**
     * Makes each category sound like the Discord one it stands in for. Android ignores this for a category
     * that exists, and brings back your choices for one that was deleted.
     */
    fun create() {
        for (kind in Kind.entries) {
            if (exists(kind)) continue
            val channel = NotificationChannel(kind.category, kind.label, NotificationManager.IMPORTANCE_HIGH)
            val original = manager.getNotificationChannel(kind.copyFrom)
            if (original != null) {
                channel.setSound(original.sound, original.audioAttributes)
                // Setting a pattern also turns vibration on or off
                channel.vibrationPattern = original.vibrationPattern
                channel.enableVibration(original.shouldVibrate())
                channel.enableLights(original.shouldShowLights())
                channel.setShowBadge(original.canShowBadge())
            }
            manager.createNotificationChannel(channel)
        }
    }

    fun exists(kind: Kind) = manager.getNotificationChannel(kind.category) != null

    /** For each kind, whether its category gets through Do Not Disturb. */
    fun overrides() = JSONObject(
        Kind.entries.associate { it.key to (manager.getNotificationChannel(it.category)?.canBypassDnd() == true) },
    ).toString()

    fun open(kind: Kind) = context.startActivity(
        Intent(Settings.ACTION_CHANNEL_NOTIFICATION_SETTINGS)
            .putExtra(Settings.EXTRA_APP_PACKAGE, context.packageName)
            .putExtra(Settings.EXTRA_CHANNEL_ID, kind.category)
            .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK),
    )
}
