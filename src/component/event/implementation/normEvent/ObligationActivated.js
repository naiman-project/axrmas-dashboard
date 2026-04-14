import Event from "../../Event"
import {Level} from "../../../../model/Level"
import {updateNormState} from "../../../../model/agentState"

function ObligationActivated(props) {
    const normInfo = props.event.message.event.normInfo
    const normName = normInfo.normId.match(/norm (\S+):/)?.[1] ?? normInfo.normId

    const activationStr = normInfo.activationCondition.value
    const maintenanceStr = normInfo.maintenanceCondition.value
    const activationFunctor = activationStr?.includes("(") ? activationStr.split("(")[0] : activationStr
    const maintenanceFunctor = maintenanceStr?.includes("(") ? maintenanceStr.split("(")[0] : maintenanceStr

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

    const logBefore = props.log.slice(0, props.log.indexOf(props.event))
    const activationBelief = logBefore.findLast(e => e.message.type === "BeliefAdded"
        && e.message.event.beliefInfo.functor === activationFunctor)
    const maintenanceBelief = maintenanceFunctor !== activationFunctor
        ? logBefore.findLast(e => e.message.type === "BeliefAdded"
            && e.message.event.beliefInfo.functor === maintenanceFunctor)
        : null
    const normStateBelief = logBefore.findLast(e => e.message.type === "BeliefAdded"
        && e.message.event.beliefInfo.functor === "active"
        && e.message.event.beliefInfo.literal?.includes(normName))

    const explanation = [activationBelief, maintenanceBelief, normStateBelief].filter(Boolean)

    updateNormState("ObligationActivated", normInfo)

    return (
        <Event type="Obligation Activated" description={description}
               timestamp={props.event.timestamp} filter={props.filter}
               log={props.log} level={Level.IMPLEMENTATION} explanation={explanation}/>
    )
}

export default ObligationActivated
