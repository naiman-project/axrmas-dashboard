import React from "react";
import Event from "../../Event";
import {Level} from "../../../../model/Level";

function GoalRemoved(props) {

  
    const result = props.event.message.event.result ?? props.event.message.event.goalStates
    const info = "State: " + result
    const goalFunctor = props.event.message.event.goalInfo?.goalFunctor

    const logBefore = props.log.slice(0, props.log.indexOf(props.event))
    const logAfter = props.log.slice(props.log.indexOf(props.event) + 1)
    // Always include the GoalCreated that started this goal
    const goalCreatedEvent = logBefore.findLast(e =>
        e.message.type === "GoalCreated" &&
        e.message.event.goalInfo?.goalFunctor === goalFunctor
    )

    // Prohibition : GoalRemoved (failed/dropped) explained by ProhibitionActivated
    // (prohibition activated — agent was forced to drop the forbidden goal)
    const prohibitionActivated = (result === "failed" || result === "dropped")
        ? logBefore.findLast(e =>
            e.message.type === "ProhibitionActivated" &&
            goalFunctor?.startsWith(e.message.event.normInfo?.aim?.split("(")[0])
          )
        : null

    // Permission : GoalRemoved (achieved) explained by PermissionInactivated
    // (agent successfully performed the permitted action — permission is exercised and goes inactive)
    const permissionInactivated = (result === "achieved")
        ? logAfter.find(e =>
            e.message.type === "PermissionInactivated" &&
            goalFunctor?.startsWith(e.message.event.normInfo?.aim?.split("(")[0])
          )
        : null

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

export default GoalRemoved;