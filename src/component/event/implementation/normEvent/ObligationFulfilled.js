import Event from "../../Event"
import {Level} from "../../../../model/Level"
import {updateNormState} from "../../../../model/agentState"

function ObligationFulfilled(props) {
    const normInfo = props.event.message.event.normInfo
    const normName = normInfo.normId.match(/norm (\S+):/)?.[1] ?? normInfo.normId

    const deadlinePart = normInfo.timeDeadline.value
        ? "\n- Before time deadline: " + normInfo.timeDeadline.value
        : normInfo.stateDeadline.value
            ? "\n- Before state deadline: " + normInfo.stateDeadline.value
            : ""

    const sanctionsPart = normInfo.ifFulfilledSanctions.length > 0
        ? "\n- Sanctions: " + normInfo.ifFulfilledSanctions.join(", ")
        : ""

    const aimFunctor = normInfo.aim?.includes("(") ? normInfo.aim.split("(")[0] : normInfo.aim
    const currentIdx = props.log.indexOf(props.event)
    const logBefore = props.log.slice(0, currentIdx)
    const logAfter = props.log.slice(currentIdx + 1)

    const activatedEvent = logBefore.findLast(e => e.message.type === "ObligationActivated"
        && e.message.event.normInfo.normId === normInfo.normId)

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

    const fulfillEvent = goalAchieved || aimBelief

    // Description: mention how the obligation was fulfilled
    let fulfillPart
    if (goalAchieved) {
        const state = goalAchieved.message.event.result ?? goalAchieved.message.event.goalStates
        fulfillPart = "\n- Goal state: " + state
    } else if (aimBelief) {
        fulfillPart = "\n- Aim belief added to belief base"
    } else {
        fulfillPart = ""
    }

    const description = "ObligationFulfilled: norm " + normName
        + "\n- Agent: " + normInfo.agent
        + "\n- Aim: " + normInfo.aim
        + fulfillPart + deadlinePart + sanctionsPart

    const explanation = [activatedEvent, fulfillEvent].filter(Boolean)

    updateNormState("ObligationFulfilled", normInfo)

    return (
        <Event type="Obligation Fulfilled" description={description}
               timestamp={props.event.timestamp} filter={props.filter}
               log={props.log} level={Level.IMPLEMENTATION} explanation={explanation}/>
    )
}

export default ObligationFulfilled
