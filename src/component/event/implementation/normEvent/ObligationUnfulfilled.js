import Event from "../../Event"
import {Level} from "../../../../model/Level"
import {updateNormState} from "../../../../model/agentState"

function ObligationUnfulfilled(props) {
    const normInfo = props.event.message.event.normInfo
    const normName = normInfo.normId.match(/norm (\S+):/)?.[1] ?? normInfo.normId

    const deadlinePart = normInfo.timeDeadline.value
    ? "\n- Time deadline was: " + normInfo.timeDeadline.value
    : normInfo.stateDeadline.value
        ? "\n- State deadline was: " + normInfo.stateDeadline.value
        : ""

    const sanctionsPart = normInfo.ifUnfulfilledSanctions.length > 0
        ? "\n- Sanctions: " + normInfo.ifUnfulfilledSanctions.join(", ")
        : "\n- No sanctions defined"

    const aimFunctor = normInfo.aim?.includes("(") ? normInfo.aim.split("(")[0] : normInfo.aim
    const currentIdx = props.log.indexOf(props.event)
    const logBefore = props.log.slice(0, currentIdx)
    const logAfter = props.log.slice(currentIdx + 1)

    const activatedEvent = logBefore.findLast(e => e.message.type === "ObligationActivated"
        && e.message.event.normInfo.normId === normInfo.normId)

    const activatedIdx = activatedEvent ? props.log.indexOf(activatedEvent) : 0
    const window = props.log.slice(activatedIdx, currentIdx)

 let goalRemoved = window.findLast(e => {
        const result = e.message.event.result ?? e.message.event.goalStates
        return e.message.type === "GoalRemoved"
            && e.message.event.goalInfo?.goalFunctor?.startsWith(aimFunctor)
            && (result === "failed" || result === "dropped")
    })
    if (!goalRemoved) {
        goalRemoved = logAfter.find(e => {
            const result = e.message.event.result ?? e.message.event.goalStates
            return e.message.type === "GoalRemoved"
                && e.message.event.goalInfo?.goalFunctor?.startsWith(aimFunctor)
                && (result === "failed" || result === "dropped")
        })
    }

    const goalSuspended = window.findLast(e =>
        e.message.type === "GoalSuspended"
        && e.message.event.goalInfo?.goalFunctor?.startsWith(aimFunctor)
    )

    const goalEvent = goalRemoved || goalSuspended

   const DEADLINE_FUNCTORS = ["expired", "deadline", "ttl", "now", "tick", "timeout", "time"]
const deadlineFunctor = normInfo.stateDeadline?.value?.includes("(")
    ? normInfo.stateDeadline.value.split("(")[0].trim()
    : normInfo.stateDeadline?.value?.trim()

const deadlineBelief = window.findLast(e =>
    e.message.type === "BeliefAdded"
    && (e.message.event.beliefInfo?.functor === deadlineFunctor
        || DEADLINE_FUNCTORS.includes(e.message.event.beliefInfo?.functor)
        || e.message.event.beliefInfo?.sources?.some(s => String(s).includes("npli")))
)

    // BeliefRemoved can also explain ObligationUnfulfilled:
    // if the maintenance/activation condition belief was removed before the deadline fired
    const maintenanceStr = normInfo.maintenanceCondition.value
    const activationStr = normInfo.activationCondition.value
    const condToCheck = maintenanceStr || activationStr
    let beliefRemovedEvent = null
    if (condToCheck && condToCheck.trim() !== "true") {
      const functors = condToCheck.includes("(")
    ? [...condToCheck.matchAll(/\b(not[\s(]+)?([a-z][a-z_]*)\s*\(/g)]
        .map(m => ({ functor: m[2], negated: !!m[1] }))
        .filter(({ functor }) => functor !== "not")
    : [{ functor: condToCheck.trim().replace(/^not\s+/, "").trim(),
         negated: /^not\s/.test(condToCheck.trim()) }]
        .filter(({ functor }) => functor && functor !== "true");
        for (const { functor, negated } of functors) {
            const found = window.findLast(e => {
                const t = e.message.type
                const f = e.message.event.beliefInfo?.functor
                return negated
                    ? (t === "BeliefAdded" || t === "BeliefFromSrcAdded") && f === functor
                    : (t === "BeliefRemoved" || t === "BeliefFromSrcRemoved") && f === functor
            })
            if (found) { beliefRemovedEvent = found; break }
        }
    }

    // Build description based on what caused the unfulfillment
    let causePart
    if (goalRemoved) {
        const result = goalRemoved.message.event.result ?? goalRemoved.message.event.goalStates
        causePart = "\n- Goal state: " + result
    } else if (goalSuspended) {
        causePart = "\n- Goal state: suspended"
    } else {
        causePart = "\n- Deadline expired (aim never attempted)"
    }

    const description = "ObligationUnfulfilled: norm " + normName
        + "\n- Agent: " + normInfo.agent
        + "\n- Aim: " + normInfo.aim
        + causePart + deadlinePart + sanctionsPart

    const explanation = [goalEvent, deadlineBelief, beliefRemovedEvent].filter(Boolean)

    updateNormState("ObligationUnfulfilled", normInfo)

    return (
        <Event type="Obligation Unfulfilled" description={description}
               timestamp={props.event.timestamp} filter={props.filter}
               log={props.log} level={Level.IMPLEMENTATION} explanation={explanation}/>
    )
}

export default ObligationUnfulfilled
