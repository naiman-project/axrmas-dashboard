import Event from "../../Event"
import {Level} from "../../../../model/Level"

function SanctionCreated(props) {
    const sanctionInfo = props.event.message.event.sanctionInfo
    const sanctionStr = sanctionInfo.sanction
    const beliefStr = sanctionInfo.consequence?.value ?? sanctionStr

    const description = "Sanction createdbelief added to belief base: " + beliefStr

    const logBefore = props.log.slice(0, props.log.indexOf(props.event))

    const sanctionRuleApplied = logBefore.findLast(e =>
        e.message.type === "SanctionRuleApplicable"
        && e.message.event.sanctionInfo.normId === sanctionInfo.normId
        && e.message.event.sanctionInfo.sanction === sanctionInfo.sanction
    )

    const explanation = [sanctionRuleApplied].filter(Boolean)

    return (
        <Event type="Sanction Created" description={description}
               timestamp={props.event.timestamp} filter={props.filter}
               log={props.log} level={Level.IMPLEMENTATION} explanation={explanation}/>
    )
}

export default SanctionCreated