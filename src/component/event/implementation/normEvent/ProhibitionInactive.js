import Event from "../../Event"
import {Level} from "../../../../model/Level"
import {updateNormState} from "../../../../model/agentState"

function ProhibitionInactive(props) {
    const normInfo = props.event.message.event.normInfo
    const normName = normInfo.normId.match(/norm (\S+):/)?.[1] ?? normInfo.normId

    const sanctionsPart = normInfo.ifInactiveSanctions.length > 0
        ? "\n- Sanctions: " + normInfo.ifInactiveSanctions.join(", ")
        : ""

    const description = "ProhibitionInactive: norm " + normName
        + "\n- Agent: " + normInfo.agent
        + "\n- Maintenance condition: " + normInfo.maintenanceCondition.value
        + sanctionsPart

    const logBefore = props.log.slice(0, props.log.indexOf(props.event))
    const maintenanceStr = normInfo.maintenanceCondition.value
    const activationStr = normInfo.activationCondition.value
    const maintenanceFunctor = maintenanceStr?.includes("(") ? maintenanceStr.split("(")[0] : maintenanceStr
    const activationFunctor = activationStr?.includes("(") ? activationStr.split("(")[0] : activationStr

    const activatedEvent = logBefore.findLast(e => e.message.type === "ProhibitionActivated"
        && e.message.event.normInfo.normId === normInfo.normId)
    const maintenanceBeliefRemoved = logBefore.findLast(e => e.message.type === "BeliefRemoved"
        && e.message.event.beliefInfo.functor === maintenanceFunctor)
    const activationBeliefRemoved = logBefore.findLast(e => e.message.type === "BeliefRemoved"
        && e.message.event.beliefInfo.functor === activationFunctor)

    const explanation = [activatedEvent, maintenanceBeliefRemoved, activationBeliefRemoved].filter(Boolean)

    updateNormState("ProhibitionInactive", normInfo)

    return (
        <Event type="Prohibition Inactive" description={description}
               timestamp={props.event.timestamp} filter={props.filter}
               log={props.log} level={Level.IMPLEMENTATION} explanation={explanation}/>
    )
}

export default ProhibitionInactive
