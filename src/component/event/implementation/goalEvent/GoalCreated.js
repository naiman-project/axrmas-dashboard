import React from "react";
import Event from "../../Event";
import {Level} from "../../../../model/Level";

function GoalCreated(props) {
    const type = "Goal Created"
    const functor = props.event.message.event.goalInfo.goalFunctor
    const state = props.event.message.event.goalStates
    const info = "State: " + state

    let description = "Goal " + functor + " created"
    const intention = props.event.message.event.goalInfo.intention.value
    const logBefore = props.log.slice(0, props.log.indexOf(props.event))

    let explanation = []
    if (intention) {
        explanation = [logBefore.findLast(e => e.message.type === "GoalCreated" && intention.intendedMeansInfo[0] && e.message.event.goalInfo.goalFunctor.includes(intention.intendedMeansInfo[0].trigger))]
        description += " from " + intention.trigger
    }

    // Obligation: GoalCreated explained by ObligationActivated (state: created)
    const obligationActivated = logBefore.findLast(e =>
        e.message.type === "ObligationActivated" &&
        functor?.startsWith(e.message.event.normInfo?.aim?.split("(")[0])
    )

    // Prohibition : GoalCreated explained by ProhibitionInactivated
    // (prohibition lifted — agent is now free to create the goal)
    const prohibitionInactivated = logBefore.findLast(e =>
        e.message.type === "ProhibitionInactivated" &&
        functor?.startsWith(e.message.event.normInfo?.aim?.split("(")[0])
    )

    // Permission : GoalCreated explained by PermissionActivated
    // (permission granted — normative allowance enables the agent to adopt the goal)
    const permissionActivated = logBefore.findLast(e =>
        e.message.type === "PermissionActivated" &&
        functor?.startsWith(e.message.event.normInfo?.aim?.split("(")[0])
    )

    explanation = [...explanation, obligationActivated, prohibitionInactivated, permissionActivated].filter(Boolean)

    return (
        <div>
            <Event type={type} description={description} info={info} timestamp={props.event.timestamp} filter={props.filter} log={props.log} level={Level.IMPLEMENTATION} explanation={explanation}/>
        </div>
    )
}

export default GoalCreated;