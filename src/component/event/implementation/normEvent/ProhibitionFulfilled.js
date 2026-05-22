import Event from "../../Event"
import {Level} from "../../../../model/Level"
import {updateNormState} from "../../../../model/agentState"

function ProhibitionFulfilled(props) {
    const normInfo = props.event.message.event.normInfo
    const normName = normInfo.normId.match(/norm (\S+):/)?.[1] ?? normInfo.normId

    const deadlinePart = normInfo.timeDeadline.value
        ? "\n- Deadline expired: " + normInfo.timeDeadline.value
        : normInfo.stateDeadline.value
            ? "\n- State deadline reached: " + normInfo.stateDeadline.value
            : ""

    const sanctionsPart = normInfo.ifFulfilledSanctions.length > 0
        ? "\n- Sanctions: " + normInfo.ifFulfilledSanctions.join(", ")
        : ""

    const description = "ProhibitionFulfilled: norm " + normName
        + "\n- Agent: " + normInfo.agent
        + "\n- Aim: " + normInfo.aim
        + deadlinePart
    
        + sanctionsPart

    const aimFunctor = normInfo.aim?.includes("(") ? normInfo.aim.split("(")[0] : normInfo.aim
    const deadlineFunctor = normInfo.stateDeadline?.value?.includes("(")
        ? normInfo.stateDeadline.value.split("(")[0].trim()
        : normInfo.stateDeadline?.value?.trim()

    const currentIdx = props.log.indexOf(props.event)
    const logBefore = props.log.slice(0, currentIdx)

    const activatedEvent = logBefore.findLast(e => e.message.type === "ProhibitionActivated"
        && e.message.event.normInfo.normId === normInfo.normId)

    const activatedIdx = activatedEvent ? props.log.indexOf(activatedEvent) : 0
    const window = props.log.slice(activatedIdx, currentIdx)

    // GoalRemoved (failed/dropped) — the agent abandoned the prohibited aim without achieving it
    const goalRemovedEvent = aimFunctor
        ? window.findLast(e =>
            e.message.type === "GoalRemoved" &&
            e.message.event.goalInfo?.goalFunctor?.startsWith(aimFunctor) &&
            (e.message.event.result === "failed" || e.message.event.result === "dropped" ||
             e.message.event.goalStates === "failed" || e.message.event.goalStates === "dropped"))
        : null

    // BeliefAdded for the state deadline — deadline condition became true
    const DEADLINE_FUNCTORS = ["expired", "deadline", "ttl", "now", "tick", "timeout", "time"]
    const deadlineBeliefEvent = window.findLast(e =>
        e.message.type === "BeliefAdded" &&
        (e.message.event.beliefInfo?.functor === deadlineFunctor ||
         DEADLINE_FUNCTORS.includes(e.message.event.beliefInfo?.functor) ||
         e.message.event.beliefInfo?.sources?.some(s => String(s).includes("npli")))
    )

    const fulfillEvent = goalRemovedEvent || deadlineBeliefEvent

    const explanation = [activatedEvent, fulfillEvent].filter(Boolean)

    updateNormState("ProhibitionFulfilled", normInfo)

    return (
        <Event type="Prohibition Fulfilled" description={description}
               timestamp={props.event.timestamp} filter={props.filter}
               log={props.log} level={Level.IMPLEMENTATION} explanation={explanation}/>
    )
}

export default ProhibitionFulfilled
