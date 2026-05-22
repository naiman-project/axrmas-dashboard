import Event from "../../Event"
import {Level} from "../../../../model/Level"
import {updateNormState} from "../../../../model/agentState"

function ObligationInactivated(props) {
    const normInfo = props.event.message.event.normInfo
    const normName = normInfo.normId.match(/norm (\S+):/)?.[1] ?? normInfo.normId

    const sanctionsPart = normInfo.ifInactiveSanctions.length > 0
        ? "\n- Sanctions: " + normInfo.ifInactiveSanctions.join(", ")
        : ""

    const description = "ObligationInactivated: norm " + normName
        + "\n- Agent: " + normInfo.agent
        + "\n- Maintenance condition: " + normInfo.maintenanceCondition.value
        + sanctionsPart

    const eventIdx = props.log.indexOf(props.event)
    const logBefore = props.log.slice(0, eventIdx)
    const logAfterWindow = props.log.slice(eventIdx + 1, eventIdx + 15)
    const maintenanceStr = normInfo.maintenanceCondition.value
    const activationStr = normInfo.activationCondition.value

    const activatedEvent = logBefore.findLast(e => e.message.type === "ObligationActivated"
        && e.message.event.normInfo.normId === normInfo.normId)

    // Inactive = condition stopped being true (inverse of activation)
    const maintenanceCauses = findInactiveCauses(maintenanceStr, logBefore, logAfterWindow)
    const activationCauses = activationStr && activationStr !== maintenanceStr
        ? findInactiveCauses(activationStr, logBefore, logAfterWindow) : []

    // GoalRemoved (failed/dropped) or GoalSuspended can also trigger ObligationInactivated
    // when the aim fails/drops/suspends causing the maintenance condition to be dropped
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

    const explanation = [activatedEvent, ...maintenanceCauses, ...activationCauses, goalRemovedEvent, goalSuspendedEvent].filter(Boolean)

    updateNormState("ObligationInactivated", normInfo)

    return (
        <Event type="Obligation Inactivated" description={description}
               timestamp={props.event.timestamp} filter={props.filter}
               log={props.log} level={Level.IMPLEMENTATION} explanation={explanation}/>
    )
}

function findInactiveCauses(conditionStr, logBefore, logAfterWindow = []) {
    if (!conditionStr || conditionStr.trim() === "true") return []

    // Handles both functor(args) and zero-arity bare predicates like picker_ready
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

export default ObligationInactivated
