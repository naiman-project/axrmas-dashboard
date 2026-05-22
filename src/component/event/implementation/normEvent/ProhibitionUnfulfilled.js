import Event from "../../Event"
import {Level} from "../../../../model/Level"
import {updateNormState} from "../../../../model/agentState"

function ProhibitionUnfulfilled(props) {
    const normInfo = props.event.message.event.normInfo
    const normName = normInfo.normId.match(/norm (\S+):/)?.[1] ?? normInfo.normId

    const sanctionsPart = normInfo.ifUnfulfilledSanctions.length > 0
        ? "\n- Sanctions: " + normInfo.ifUnfulfilledSanctions.join(", ")
        : ""

    const aimFunctor = normInfo.aim?.includes("(") ? normInfo.aim.split("(")[0] : normInfo.aim
    const currentIdx = props.log.indexOf(props.event)
    const logBefore = props.log.slice(0, currentIdx)
    const logAfter = props.log.slice(currentIdx + 1)

    const activatedEvent = logBefore.findLast(e => e.message.type === "ProhibitionActivated"
        && e.message.event.normInfo.normId === normInfo.normId)

    // GoalRemoved(achieved) means the agent completed the prohibited goal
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

    const violationEvent = goalAchieved || null

    let violationPart
    if (goalAchieved) {
        const state = goalAchieved.message.event.result ?? goalAchieved.message.event.goalStates
        violationPart = "\n- Goal state: " + state
    } else {
        violationPart = ""
    }

    const description = "ProhibitionUnfulfilled: norm " + normName
        + "\n- Agent: " + normInfo.agent
        + "\n- Aim: " + normInfo.aim
        + violationPart + sanctionsPart

    const explanation = [activatedEvent, violationEvent].filter(Boolean)

    updateNormState("ProhibitionUnfulfilled", normInfo)

    return (
        <Event type="Prohibition Unfulfilled" description={description}
               timestamp={props.event.timestamp} filter={props.filter}
               log={props.log} level={Level.IMPLEMENTATION} explanation={explanation}/>
    )
}

export default ProhibitionUnfulfilled
