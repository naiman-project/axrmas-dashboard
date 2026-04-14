import Event from "../../Event"
import {Level} from "../../../../model/Level"
import {updateNormState} from "../../../../model/agentState"

function PermissionInactive(props) {
    const normInfo = props.event.message.event.normInfo
    const normName = normInfo.normId.match(/norm (\S+):/)?.[1] ?? normInfo.normId

    const sanctionsPart = normInfo.ifInactiveSanctions.length > 0
        ? "\n- :Sanctions: " + normInfo.ifInactiveSanctions.join(", ")
        : ""

    const deadlinePart = normInfo.timeDeadline?.value
        ? "\n- Deadline expired: " + normInfo.timeDeadline.value
        : ""

    const description = "PermissionInactive: norm " + normName
        + "\n- Agent: " + normInfo.agent
        + "\n- Aim: " + normInfo.aim
        + "\n- Maintenance condition: " + normInfo.maintenanceCondition?.value
        + deadlinePart + sanctionsPart

    const logBefore = props.log.slice(0, props.log.indexOf(props.event))
    const maintenanceStr = normInfo.maintenanceCondition?.value
    const activationStr = normInfo.activationCondition?.value
    const maintenanceFunctor = maintenanceStr?.includes("(") ? maintenanceStr.split("(")[0] : maintenanceStr
    const activationFunctor = activationStr?.includes("(") ? activationStr.split("(")[0] : activationStr

    const activatedEvent = logBefore.findLast(e => e.message.type === "PermissionActivated"
        && e.message.event.normInfo.normId === normInfo.normId)
    const maintenanceBeliefRemoved = maintenanceFunctor
        ? logBefore.findLast(e => e.message.type === "BeliefRemoved"
            && e.message.event.beliefInfo.functor === maintenanceFunctor)
        : null
    const activationBeliefRemoved = activationFunctor && activationFunctor !== maintenanceFunctor
        ? logBefore.findLast(e => e.message.type === "BeliefRemoved"
            && e.message.event.beliefInfo.functor === activationFunctor)
        : null

    const explanation = [activatedEvent, maintenanceBeliefRemoved, activationBeliefRemoved].filter(Boolean)

    updateNormState("PermissionInactive", normInfo)

    return (
        <Event type="Permission Inactive" description={description}
               timestamp={props.event.timestamp} filter={props.filter}
               log={props.log} level={Level.IMPLEMENTATION} explanation={explanation}/>
    )
}

export default PermissionInactive
