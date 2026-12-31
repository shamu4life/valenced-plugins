package shamu4life.prioritypeople

import org.json.JSONObject
import java.io.File

/** The kinds of alert a person can be a priority for. Keep [key] in sync with `people.ts`. */
internal enum class Kind(val key: String, val pushType: String, val category: String, val label: String, val copyFrom: String) {
    DMS("dms", "MESSAGE_CREATE", "shamu4life.priority-people.dms", "Priority DMs", "directMessages"),
    CALLS("calls", "CALL_RING", "shamu4life.priority-people.calls", "Priority calls", "calls"),
}

/** Discord's channel type for a one-to-one DM. */
private const val DIRECT_MESSAGE = "1"

/** The people chosen in the plugin's settings. Read for each alert, so changes apply right away. */
internal class People(private val file: File) {
    fun isPriority(userId: String, kind: Kind): Boolean {
        if (!file.isFile) return false
        val person = JSONObject(file.readText()).optJSONObject("people")?.optJSONObject(userId)
        return person?.optBoolean(kind.key) == true
    }
}

/** Start of the tag Discord gives the alert for a push, or null if it isn't a one-to-one DM or call from a priority person. */
internal fun People.priorityTag(push: (String) -> String?): Pair<String, Kind>? {
    val kind = Kind.entries.find { it.pushType == push("type") } ?: return null
    if (push("channel_type") != DIRECT_MESSAGE) return null
    val userId = push("user_id") ?: return null
    val channelId = push("channel_id") ?: return null
    return if (isPriority(userId, kind)) kind.pushType + channelId to kind else null
}
