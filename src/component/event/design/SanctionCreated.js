import Event from "../Event"
import {Level} from "../../../model/Level"

function SanctionCreated(props) {
    const sanctionInfo = props.event.message.event.sanctionInfo
    const sanctionStr = sanctionInfo.sanction
    const normId = sanctionInfo.normId
    const eventType = sanctionInfo.eventType
    const normIdDisplay = normId.replace(/^n_/, "")

    const r = str => {
        if (str == null) return ""
        const s = typeof str === "object" ? (str.type || str.name || str.id || JSON.stringify(str)) : String(str)
        return s.replace(/_/g, " ").replace(/[()]/g, " ").replace(/"/g, "").replace(/\s+/g, " ").trim()
    }

    const beliefStr = sanctionInfo.consequence?.value ?? sanctionStr
    const description = "A sanction was applied because norm " + r(normIdDisplay)
        + (eventType ? " was " + eventType : "")
        + "consequence: " + r(beliefStr)

    const logBefore = props.log.slice(0, props.log.indexOf(props.event))

    const normViolation = logBefore.findLast(e =>
        ["ObligationUnfulfilled", "ProhibitionUnfulfilled", "ObligationInactive",
         "ProhibitionInactive", "PermissionInactive", "ObligationFulfilled", "ProhibitionFulfilled"]
            .includes(e.message.type)
        && (normId ? e.message.event.normInfo.normId.includes(normId) : true)
    )

    const explanation = [normViolation].filter(Boolean)

    return (
        <Event type="Sanction Created" description={description}
               timestamp={props.event.timestamp} filter={props.filter}
               log={props.log} level={Level.DESIGN} explanation={explanation}/>
    )
}

export default SanctionCreated
