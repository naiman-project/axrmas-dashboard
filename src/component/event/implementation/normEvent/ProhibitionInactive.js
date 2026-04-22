import Event from "../../Event"
import {Level} from "../../../../model/Level"
import {updateNormState} from "../../../../model/agentState"

function ProhibitionInactive(props) {
    const normInfo = props.event.message.event.normInfo
    const normName = normInfo.normId.match(/norm (\S+):/)?.[1] ?? normInfo.normId

    const sanctionsPart = normInfo.ifInactiveSanctions.length > 0
        ? "\n- Sanctions: " + normInfo.ifInactiveSanctions.join(", ")
        : ""

    const description = "ProhibitionInactive: norm " + normName
        + "\n- Agent: " + normInfo.agent
        + "\n- Maintenance condition: " + normInfo.maintenanceCondition.value
        + sanctionsPart

    const eventIdx = props.log.indexOf(props.event)
    const logBefore = props.log.slice(0, eventIdx)
    // Due to the NPL async notifier, the belief-removal that caused the norm to go
    // inactive may be logged a few events AFTER the ProhibitionInactive event itself.
    // We therefore also search a small window of events immediately following it.
    const logAfterWindow = props.log.slice(eventIdx + 1, eventIdx + 15)
    const maintenanceStr = normInfo.maintenanceCondition.value
    const activationStr = normInfo.activationCondition.value

    const activatedEvent = logBefore.findLast(e => e.message.type === "ProhibitionActivated"
        && e.message.event.normInfo.normId === normInfo.normId)

    const maintenanceCauses = findInactiveCauses(maintenanceStr, logBefore, logAfterWindow)
    const activationCauses = activationStr && activationStr !== maintenanceStr
        ? findInactiveCauses(activationStr, logBefore, logAfterWindow) : []

    const explanation = [activatedEvent, ...maintenanceCauses, ...activationCauses]

    updateNormState("ProhibitionInactive", normInfo)

    return (
        <Event type="Prohibition Inactive" description={description}
               timestamp={props.event.timestamp} filter={props.filter}
               log={props.log} level={Level.IMPLEMENTATION} explanation={explanation}/>
    )
}

// conditionStr is the maintenance condition that is no longer satisfied.
// For a positive condition (e.g. packer_status(idle)), the norm goes inactive when the
// corresponding belief is REMOVED — search in logBefore first, then in the after-window
// because the NPL async notifier can log the norm event before the belief removal.
// For a negated condition (e.g. not(some_fact)), the norm goes inactive when that fact
// is ADDED.
function findInactiveCauses(conditionStr, logBefore, logAfterWindow = []) {
    if (!conditionStr || conditionStr.trim() === "true") return []

    const functors = [...conditionStr.matchAll(/\b(not[\s(]+)?([a-z][a-z_]*)\s*\(/g)]
        .map(m => ({ functor: m[2], negated: !!m[1] }))
        .filter(({ functor }) => functor !== "not")

    return functors.map(({ functor, negated }) => {
        const matches = e => {
            const t = e.message.type
            const f = e.message.event.beliefInfo?.functor
            return negated
                ? (t === "BeliefAdded" || t === "BeliefFromSrcAdded") && f === functor
                : (t === "BeliefRemoved" || t === "BeliefFromSrcRemoved") && f === functor
        }
        // prefer the most recent match in logBefore; fall back to first match in the after-window
        return logBefore.findLast(matches) ?? logAfterWindow.find(matches) ?? null
    }).filter(Boolean)
}

export default ProhibitionInactive
