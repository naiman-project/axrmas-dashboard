import Event from "../../Event"
import {Level} from "../../../../model/Level"
import {updateNormState} from "../../../../model/agentState"

function ProhibitionInactivated(props) {
    const normInfo = props.event.message.event.normInfo
    const normName = normInfo.normId.match(/norm (\S+):/)?.[1] ?? normInfo.normId

    const sanctionsPart = normInfo.ifInactiveSanctions.length > 0
        ? "\n- Sanctions: " + normInfo.ifInactiveSanctions.join(", ")
        : ""

    const description = "ProhibitionInactivated: norm " + normName
        + "\n- Agent: " + normInfo.agent
        + "\n- Maintenance condition: " + normInfo.maintenanceCondition.value
        + sanctionsPart

    const eventIdx = props.log.indexOf(props.event)
    const logBefore = props.log.slice(0, eventIdx)
    // Due to the NPL async notifier, the belief-removal that caused the norm to go
    // inactive may be logged a few events AFTER the ProhibitionInactivated event itself.
    // We therefore also search a small window of events immediately following it.
    const logAfterWindow = props.log.slice(eventIdx + 1, eventIdx + 15)
    const maintenanceStr = normInfo.maintenanceCondition.value
    const activationStr = normInfo.activationCondition.value

    const activatedEvent = logBefore.findLast(e => e.message.type === "ProhibitionActivated"
        && e.message.event.normInfo.normId === normInfo.normId)

    const maintenanceCauses = findInactiveCauses(maintenanceStr, logBefore, logAfterWindow)
    const activationCauses = activationStr && activationStr !== maintenanceStr
        ? findInactiveCauses(activationStr, logBefore, logAfterWindow) : []

   const explanation = [activatedEvent, ...maintenanceCauses, ...activationCauses].filter(Boolean)

    updateNormState("ProhibitionInactivated", normInfo)

    return (
        <Event type="Prohibition Inactivated" description={description}
               timestamp={props.event.timestamp} filter={props.filter}
               log={props.log} level={Level.IMPLEMENTATION} explanation={explanation}/>
    )
}

function findInactiveCauses(conditionStr, logBefore, logAfterWindow = []) {
    if (!conditionStr || conditionStr.trim() === "true") return []

 const functors = conditionStr.includes("(")
    ? [...conditionStr.matchAll(/\b(not[\s(]+)?([a-z][a-z_]*)\s*\(/g)]
        .map(m => ({ functor: m[2], negated: !!m[1] }))
        .filter(({ functor }) => functor !== "not")
    : [{ functor: conditionStr.trim().replace(/^not\s+/, "").trim(),
         negated: /^not\s/.test(conditionStr.trim()) }]
        .filter(({ functor }) => functor && functor !== "true")

    return functors.map(({ functor, negated }) => {
        const matches = e => {
            const t = e.message.type
            const f = e.message.event.beliefInfo?.functor
            return negated
                ? (t === "BeliefAdded" || t === "BeliefFromSrcAdded") && f === functor
                : (t === "BeliefRemoved" || t === "BeliefFromSrcRemoved") && f === functor
        }
        
        return logBefore.findLast(matches) ?? logAfterWindow.find(matches) ?? null
    }).filter(Boolean)
}

export default ProhibitionInactivated
