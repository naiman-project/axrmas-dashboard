import Event from "../../Event"
import {Level} from "../../../../model/Level"

function SanctionCreated(props) {
    const sanctionInfo = props.event.message.event.sanctionInfo
    const sanctionStr = sanctionInfo.sanction
    const beliefStr = sanctionInfo.consequence?.value ?? sanctionStr

    const description = "Sanction created — belief added to belief base: " + beliefStr

    const logBefore = props.log.slice(0, props.log.indexOf(props.event))

    const sanctionRuleApplied = logBefore.findLast(e =>
        e.message.type === "SanctionRuleApplicable"
        && e.message.event.sanctionInfo.normId === sanctionInfo.normId
        && e.message.event.sanctionInfo.sanction === sanctionInfo.sanction
    )

    // BeliefAdded that satisfied the sanction rule's applicable condition —
    // this is the agent mental state event that caused the rule to fire.
    // Note: linking to the triggering norm event (e.g. ProhibitionUnfulfilled) is intentionally
    // avoided here — norm events are explained by agent mental state, not by other norm events.
    const applicableConditionStr = sanctionRuleApplied?.message.event.sanctionInfo.applicableCondition?.value
    const applicableFunctor = applicableConditionStr && applicableConditionStr.trim() !== "true"
        ? (applicableConditionStr.includes("(")
            ? applicableConditionStr.split("(")[0].trim()
            : applicableConditionStr.trim())
        : null

    const applicableBeliefEvent = applicableFunctor
        ? logBefore.findLast(e =>
            e.message.type === "BeliefAdded" &&
            e.message.event.beliefInfo?.functor === applicableFunctor)
        : null

    const explanation = [sanctionRuleApplied, applicableBeliefEvent].filter(Boolean)

    return (
        <Event type="Sanction Created" description={description}
               timestamp={props.event.timestamp} filter={props.filter}
               log={props.log} level={Level.IMPLEMENTATION} explanation={explanation}/>
    )
}

export default SanctionCreated