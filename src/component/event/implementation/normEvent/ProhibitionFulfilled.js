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

    const logBefore = props.log.slice(0, props.log.indexOf(props.event))

    const activatedEvent = logBefore.findLast(e => e.message.type === "ProhibitionActivated"
        && e.message.event.normInfo.normId === normInfo.normId)

    const explanation = [activatedEvent].filter(Boolean)

    updateNormState("ProhibitionFulfilled", normInfo)

    return (
        <Event type="Prohibition Fulfilled" description={description}
               timestamp={props.event.timestamp} filter={props.filter}
               log={props.log} level={Level.IMPLEMENTATION} explanation={explanation}/>
    )
}

export default ProhibitionFulfilled
