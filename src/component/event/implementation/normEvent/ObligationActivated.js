import Event from "../../Event"
import {Level} from "../../../../model/Level"
import {updateNormState} from "../../../../model/agentState"

function ObligationActivated(props) {
    const normInfo = props.event.message.event.normInfo
    const normName = normInfo.normId.match(/norm (\S+):/)?.[1] ?? normInfo.normId

    const activationStr = normInfo.activationCondition.value
    const maintenanceStr = normInfo.maintenanceCondition.value

    const deadlinePart = normInfo.timeDeadline.value
        ? "\n- Deadline: " + normInfo.timeDeadline.value
        : normInfo.stateDeadline.value
            ? "\n- Deadline: " + normInfo.stateDeadline.value
            : ""

    const sanctionsPart = normInfo.ifUnfulfilledSanctions.length > 0
        ? "\n- If unfulfilled: " + normInfo.ifUnfulfilledSanctions.join(", ")
        : "\n- If unfulfilled: none"

    const description = "ObligationActivated: norm " + normName
        + "\n- Agent: " + normInfo.agent
        + "\n- Aim: " + normInfo.aim
        + "\n- Activation condition: " + activationStr
        + deadlinePart + sanctionsPart

    const currentIdx = props.log.indexOf(props.event)
    const logBefore = props.log.slice(0, currentIdx)
    const logAfter = props.log.slice(currentIdx + 1)

    // Parse activation condition to find the belief events that caused it
    const activationEvents = findConditionCauses(activationStr, logBefore)
    const maintenanceEvents = maintenanceStr && maintenanceStr !== activationStr
        ? findConditionCauses(maintenanceStr, logBefore) : []

    // GoalCreated matching the obligation's aim — agent committed to the obligated task after activation
    const aimFunctor = normInfo.aim?.includes("(") ? normInfo.aim.split("(")[0] : normInfo.aim
    const goalCreatedEvent = aimFunctor
        ? logAfter.find(e =>
            e.message.type === "GoalCreated" &&
            e.message.event.goalInfo?.goalFunctor?.startsWith(aimFunctor))
        : null

    const explanation = [...activationEvents, ...maintenanceEvents, goalCreatedEvent].filter(Boolean)

    updateNormState("ObligationActivated", normInfo)

    return (
        <Event type="Obligation Activated" description={description}
               timestamp={props.event.timestamp} filter={props.filter}
               log={props.log} level={Level.IMPLEMENTATION} explanation={explanation}/>
    )
}

function findConditionCauses(conditionStr, logBefore) {
    if (!conditionStr || conditionStr.trim() === "true") return []

    const functors = [...conditionStr.matchAll(/\b(not[\s(]+)?([a-z][a-z_]*)\s*\(/g)]
        .map(m => ({ functor: m[2], negated: !!m[1] }))
        .filter(({ functor }) => functor !== "not")

    return functors.map(({ functor, negated }) =>
        logBefore.findLast(e => {
            const t = e.message.type
            const f = e.message.event.beliefInfo?.functor
            return negated
                ? (t === "BeliefRemoved" || t === "BeliefFromSrcRemoved") && f === functor
                : (t === "BeliefAdded" || t === "BeliefFromSrcAdded") && f === functor
        })
    ).filter(Boolean)
}

export default ObligationActivated
