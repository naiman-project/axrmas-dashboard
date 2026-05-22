import Event from "../../Event"
import {Level} from "../../../../model/Level"

function SanctionRuleApplicable(props) {
    const sanctionInfo = props.event.message.event.sanctionInfo


    const condition = sanctionInfo.applicableCondition?.value ?? "true"
    const conditionPart = "Sanction Applicable: " + condition

    const description = "Sanction rule applicablenorm " + sanctionInfo.normId
        + " triggered on: " + sanctionInfo.eventType
        + "sanction: " + sanctionInfo.sanction
        + conditionPart

    const currentIdx = props.log.indexOf(props.event)

    const logBefore = props.log.slice(0, currentIdx)

    const normEvent = logBefore.findLast(e =>
        ["ObligationUnfulfilled", "ProhibitionUnfulfilled",
         "ObligationInactivated",    "ProhibitionInactivated",   "PermissionInactivated",
         "ObligationFulfilled",   "ProhibitionFulfilled"]
            .includes(e.message.type)
        && e.message.event.normInfo.normId.includes(sanctionInfo.normId)
    )

    const explanation = [normEvent].filter(Boolean)

    return (
        <Event type="Sanction Rule Applicable" description={description}
               timestamp={props.event.timestamp} filter={props.filter}
               log={props.log} level={Level.IMPLEMENTATION} explanation={explanation}/>
    )
}

export default SanctionRuleApplicable