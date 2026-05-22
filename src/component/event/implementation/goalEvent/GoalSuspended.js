import React from "react";
import Event from "../../Event";
import {Level} from "../../../../model/Level";

function GoalSuspended(props) {

    const info = "State: " + props.event.message.event.goalStates
    const goalFunctor = props.event.message.event.goalInfo?.goalFunctor

    const logBefore = props.log.slice(0, props.log.indexOf(props.event))

    // Always include the GoalCreated that started this goal
    const goalCreatedEvent = logBefore.findLast(e =>
        e.message.type === "GoalCreated" &&
        e.message.event.goalInfo?.goalFunctor === goalFunctor
    )

    // Prohibition : GoalSuspended explained by ProhibitionActivated (state: suspended)
    // (prohibition activated — agent must suspend the forbidden goal)
    const prohibitionActivated = logBefore.findLast(e =>
        e.message.type === "ProhibitionActivated" &&
        goalFunctor?.startsWith(e.message.event.normInfo?.aim?.split("(")[0])
    )

    // Permission: GoalSuspended explained by PermissionInactivated (state: suspended)
    // (permission revoked — normative allowance gone, goal must be suspended)
    const permissionInactivated = logBefore.findLast(e =>
        e.message.type === "PermissionInactivated" &&
        goalFunctor?.startsWith(e.message.event.normInfo?.aim?.split("(")[0])
    )

    const explanation = [goalCreatedEvent, prohibitionActivated, permissionInactivated].filter(Boolean)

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

export default GoalSuspended;