import Event from "../../Event"
import {Level} from "../../../../model/Level"
import {updateNormState} from "../../../../model/agentState"

function ProhibitionActivated(props) {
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
        ? "\n- If violated: " + normInfo.ifUnfulfilledSanctions.join(", ")
        : "\n- If violated: none"

    const description = "ProhibitionActivated: norm " + normName
        + "\n- Agent: " + normInfo.agent
        + "\n- Aim: " + normInfo.aim
        + "\n- Activation condition: " + activationStr
        + deadlinePart + sanctionsPart

    const logBefore = props.log.slice(0, props.log.indexOf(props.event))

    const activationEvents = findConditionCauses(activationStr, logBefore)
    const maintenanceEvents = maintenanceStr && maintenanceStr !== activationStr
        ? findConditionCauses(maintenanceStr, logBefore) : []

    // GoalRemoved / GoalSuspended matching the prohibition's aim — agent dropped or suspended
    // the prohibited goal, which may have triggered the activation condition
    const aimFunctor = normInfo.aim?.includes("(") ? normInfo.aim.split("(")[0] : normInfo.aim
    const goalRemovedEvent = aimFunctor
        ? logBefore.findLast(e =>
            e.message.type === "GoalRemoved" &&
            e.message.event.goalInfo?.goalFunctor?.startsWith(aimFunctor) &&
            (e.message.event.result === "failed" || e.message.event.result === "dropped" ||
             e.message.event.goalStates === "failed" || e.message.event.goalStates === "dropped"))
        : null
    const goalSuspendedEvent = aimFunctor
        ? logBefore.findLast(e =>
            e.message.type === "GoalSuspended" &&
            e.message.event.goalInfo?.goalFunctor?.startsWith(aimFunctor))
        : null

    const explanation = [...activationEvents, ...maintenanceEvents, goalRemovedEvent, goalSuspendedEvent].filter(Boolean)

    updateNormState("ProhibitionActivated", normInfo)

    return (
        <Event type="Prohibition Activated" description={description}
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

export default ProhibitionActivated
