import Event from "../Event"
import {Level} from "../../../model/Level"

function NormFulfilled(props) {
    const normInfo = props.event.message.event.normInfo
    const normName = ((normInfo.normId.match(/norm (\S+):/)?.[1] ?? normInfo.normId)).replace(/^n_/, "")

    const activatedType = normInfo.normType.charAt(0).toUpperCase()
        + normInfo.normType.slice(1) + "Activated"

    const currentIdx = props.log.indexOf(props.event)
    const logBefore = props.log.slice(0, currentIdx)
    const logAfter = props.log.slice(currentIdx + 1)

    const activatedEvent = logBefore.findLast(e => e.message.type === activatedType
        && e.message.event.normInfo.normId === normInfo.normId)

    let aimEvent = null
    if (normInfo.normType === "obligation") {
        const aimFunctor = normInfo.aim?.includes("(") ? normInfo.aim.split("(")[0] : normInfo.aim
        // GoalRemoved(achieved) may appear BEFORE or AFTER this event
        let goalAchieved = logBefore.findLast(e =>
            e.message.type === "GoalRemoved"
            && e.message.event.goalInfo?.goalFunctor?.startsWith(aimFunctor)
            && (e.message.event.result === "achieved" || e.message.event.goalStates === "achieved")
        )
        if (!goalAchieved) {
            goalAchieved = logAfter.find(e =>
                e.message.type === "GoalRemoved"
                && e.message.event.goalInfo?.goalFunctor?.startsWith(aimFunctor)
                && (e.message.event.result === "achieved" || e.message.event.goalStates === "achieved")
            )
        }
        // Fallback: BeliefAdded for the aim
        const aimBelief = !goalAchieved ? logBefore.findLast(e =>
            e.message.type === "BeliefAdded"
            && e.message.event.beliefInfo?.functor === aimFunctor
        ) : null
        aimEvent = goalAchieved || aimBelief
    }

    const explanation = [activatedEvent, aimEvent].filter(Boolean)

    const deadlinePart = normInfo.timeDeadline.value
        ? " before time deadline: " + normInfo.timeDeadline.value
        : normInfo.stateDeadline.value
            ? " before state deadline: " + normInfo.stateDeadline.value
            : ""

    const r = str => {
        if (str == null) return ""
        const s = typeof str === "object" ? (str.type || str.name || str.id || JSON.stringify(str)) : String(str)
        return s.replace(/_/g, " ").replace(/[()]/g, " ").replace(/"/g, "").replace(/\s+/g, " ").trim()
    }
    const rSanction = s => r(typeof s === "object" && s !== null ? (s.type || s.name || s.id || s.sanction || "") : String(s ?? "").replace(/^s_/, ""))

    const rewardPart = normInfo.ifFulfilledSanctions.length > 0
        ? "reward: " + normInfo.ifFulfilledSanctions.map(rSanction).join(", ")
        : ""

    let description
    const type = "Norm Fulfilled"
    if (normInfo.normType === "obligation") {
        description = r(normInfo.agent) + " fulfilled obligation " + r(normName)
            + " by achieving " + r(normInfo.aim) + (deadlinePart ? " —" + deadlinePart : "") + rewardPart
    } else {
        description = r(normInfo.agent) + " complied with prohibition " + r(normName)
            + "did not perform " + r(normInfo.aim) + (deadlinePart ? " —" + deadlinePart : "") + rewardPart
    }

    return (
        <Event type={type} description={description}
               timestamp={props.event.timestamp} filter={props.filter}
               log={props.log} level={Level.DESIGN} explanation={explanation}/>
    )
}

export default NormFulfilled
