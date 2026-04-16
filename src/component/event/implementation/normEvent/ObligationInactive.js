import Event from "../../Event"
import {Level} from "../../../../model/Level"
import {updateNormState} from "../../../../model/agentState"

function ObligationInactive(props) {
    const normInfo = props.event.message.event.normInfo
    const normName = normInfo.normId.match(/norm (\S+):/)?.[1] ?? normInfo.normId

    const sanctionsPart = normInfo.ifInactiveSanctions.length > 0
        ? "\n- Sanctions: " + normInfo.ifInactiveSanctions.join(", ")
        : ""

    const description = "ObligationInactive: norm " + normName
        + "\n- Agent: " + normInfo.agent
        + "\n- Maintenance condition: " + normInfo.maintenanceCondition.value
        + sanctionsPart

    const logBefore = props.log.slice(0, props.log.indexOf(props.event))
    const maintenanceStr = normInfo.maintenanceCondition.value
    const activationStr = normInfo.activationCondition.value

    const activatedEvent = logBefore.findLast(e => e.message.type === "ObligationActivated"
        && e.message.event.normInfo.normId === normInfo.normId)

    // Inactive = condition stopped being true (inverse of activation)
    const maintenanceCauses = findInactiveCauses(maintenanceStr, logBefore)
    const activationCauses = activationStr && activationStr !== maintenanceStr
        ? findInactiveCauses(activationStr, logBefore) : []

    const explanation = [activatedEvent, ...maintenanceCauses, ...activationCauses]

    updateNormState("ObligationInactive", normInfo)

    return (
        <Event type="Obligation Inactive" description={description}
               timestamp={props.event.timestamp} filter={props.filter}
               log={props.log} level={Level.IMPLEMENTATION} explanation={explanation}/>
    )
}

function findInactiveCauses(conditionStr, logBefore) {
    if (!conditionStr || conditionStr.trim() === "true") return []

    const functors = [...conditionStr.matchAll(/\b(not[\s(]+)?([a-z][a-z_]*)\s*\(/g)]
        .map(m => ({ functor: m[2], negated: !!m[1] }))
        .filter(({ functor }) => functor !== "not")

    return functors.map(({ functor, negated }) =>
        logBefore.findLast(e => {
            const t = e.message.type
            const f = e.message.event.beliefInfo?.functor
            return negated
                ? (t === "BeliefAdded" || t === "BeliefFromSrcAdded") && f === functor
                : (t === "BeliefRemoved" || t === "BeliefFromSrcRemoved") && f === functor
        })
    ).filter(Boolean)
}

export default ObligationInactive
