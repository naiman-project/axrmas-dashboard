import Event from "../../Event"
import {Level} from "../../../../model/Level"
import {updateNormState} from "../../../../model/agentState"

function ObligationUnfulfilled(props) {
    const normInfo = props.event.message.event.normInfo
    const normName = normInfo.normId.match(/norm (\S+):/)?.[1] ?? normInfo.normId

    const deadlinePart = normInfo.timeDeadline.value
        ? "\n- Time deadline was: " + normInfo.timeDeadline.value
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

    let goalRemoved = logBefore.findLast(e =>
        e.message.type === "GoalRemoved"
        && e.message.event.goalInfo?.goalFunctor?.startsWith(aimFunctor)
    )
    if (!goalRemoved) {
        goalRemoved = logAfter.find(e =>
            e.message.type === "GoalRemoved"
            && e.message.event.goalInfo?.goalFunctor?.startsWith(aimFunctor)
        )
    }

    const goalSuspended = logBefore.findLast(e =>
        e.message.type === "GoalSuspended"
        && e.message.event.goalInfo?.goalFunctor?.startsWith(aimFunctor)
    )

    const goalEvent = goalRemoved || goalSuspended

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

    const explanation = [activatedEvent, goalEvent].filter(Boolean)

    updateNormState("ObligationUnfulfilled", normInfo)

    return (
        <Event type="Obligation Unfulfilled" description={description}
               timestamp={props.event.timestamp} filter={props.filter}
               log={props.log} level={Level.IMPLEMENTATION} explanation={explanation}/>
    )
}

export default ObligationUnfulfilled
