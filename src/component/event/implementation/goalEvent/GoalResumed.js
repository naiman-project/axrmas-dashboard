import Event from "../../Event";
import {Level} from "../../../../model/Level";

function GoalResumed(props) {

    const info = "State: " + props.event.message.event.goalStates
    const goalFunctor = props.event.message.event.goalInfo?.goalFunctor

    // Explanation: find the GoalSuspended event that preceded this resumption
    const logBefore = props.log.slice(0, props.log.indexOf(props.event))
    const goalSuspendedEvent = logBefore.findLast(e =>
        e.message.type === "GoalSuspended" &&
        e.message.event.goalInfo?.goalFunctor === goalFunctor
    )

    // Obligation : GoalResumed explained by ObligationActivated (state: resumed)
    const obligationActivated = logBefore.findLast(e =>
        e.message.type === "ObligationActivated" &&
        goalFunctor?.startsWith(e.message.event.normInfo?.aim?.split("(")[0])
    )

    // Prohibition: GoalResumed explained by ProhibitionInactivated (state: resumed)
    // (prohibition lifted — previously suspended goal can now resume)
    const prohibitionInactivated = logBefore.findLast(e =>
        e.message.type === "ProhibitionInactivated" &&
        goalFunctor?.startsWith(e.message.event.normInfo?.aim?.split("(")[0])
    )

    // Permission: GoalResumed explained by PermissionActivated (state: resumed)
    // (permission reactivated — agent can once again pursue the permitted aim)
    const permissionActivated = logBefore.findLast(e =>
        e.message.type === "PermissionActivated" &&
        goalFunctor?.startsWith(e.message.event.normInfo?.aim?.split("(")[0])
    )

    const explanation = [goalSuspendedEvent, obligationActivated, prohibitionInactivated, permissionActivated].filter(Boolean)

    return (
        <div>
            <Event type={props.event.message.type.replace(/\B([A-Z])\B/g, ' $1')}
                   description={props.event.message.log}
                   info={info}
                   timestamp={props.event.timestamp}
                   filter={props.filter}
                   log={props.log}
                   level={Level.IMPLEMENTATION}
                   explanation={explanation}/>
        </div>
    )
}

export default GoalResumed;
