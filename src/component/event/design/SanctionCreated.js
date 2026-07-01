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
        // + "consequence: " + r(beliefStr)

    const logBefore = props.log.slice(0, props.log.indexOf(props.event))

    const normViolation = logBefore.findLast(e =>
        ["ObligationUnfulfilled", "ProhibitionUnfulfilled", "ObligationInactivated",
         "ProhibitionInactivated", "PermissionInactivated", "ObligationFulfilled", "ProhibitionFulfilled"]
            .includes(e.message.type)
        && (normId ? e.message.event.normInfo.normId.includes(normId) : true)
    )

    const sanctionRuleApplied = logBefore.findLast(e =>
        e.message.type === "SanctionRuleApplicable"
        && e.message.event.sanctionInfo.normId === normId
        && e.message.event.sanctionInfo.sanction === sanctionInfo.sanction
    )

    const applicableConditionStr = sanctionRuleApplied?.message.event.sanctionInfo.applicableCondition?.value
    const applicableFunctor = applicableConditionStr && applicableConditionStr.trim() !== "true"
        ? (applicableConditionStr.includes("(")
            ? applicableConditionStr.split("(")[0].trim()
            : applicableConditionStr.trim())
        : null

    const applicableBeliefEvent = applicableFunctor
        ? logBefore.findLast(e =>
            e.message.type === "BeliefAdded"
            && e.message.event.beliefInfo?.functor === applicableFunctor)
        : null

    const explanation = [normViolation, sanctionRuleApplied, applicableBeliefEvent].filter(Boolean)

    return (
        <Event type="Sanction Created" description={description}
               timestamp={props.event.timestamp} filter={props.filter}
               log={props.log} level={Level.DESIGN} explanation={explanation}/>
    )
}

export default SanctionCreated
