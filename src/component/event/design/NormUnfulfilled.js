import Event from "../Event"
import {Level} from "../../../model/Level"

function NormUnfulfilled(props) {
    const normInfo = props.event.message.event.normInfo
    const normName = ((normInfo.normId.match(/norm (\S+):/)?.[1] ?? normInfo.normId)).replace(/^n_/, "")

    const activatedType = normInfo.normType.charAt(0).toUpperCase()
        + normInfo.normType.slice(1) + "Activated"

    const currentIdx = props.log.indexOf(props.event)
    const logBefore = props.log.slice(0, currentIdx)
    const logAfter = props.log.slice(currentIdx + 1)

    const activatedEvent = logBefore.findLast(e => e.message.type === activatedType
        && e.message.event.normInfo.normId === normInfo.normId)

    let extraEvent = null
    if (normInfo.normType === "obligation") {
        // For obligation: find GoalRemoved(failed/suspended) or GoalSuspended for the aim
        const aimFunctor = normInfo.aim?.includes("(") ? normInfo.aim.split("(")[0] : normInfo.aim
        let goalRemoved = logBefore.findLast(e =>
            e.message.type === "GoalRemoved"
            && e.message.event.goalInfo?.goalFunctor?.startsWith(aimFunctor)
        )
        if (!goalRemoved) {
            goalRemoved = logAfter.find(e =>
                e.message.type === "GoalRemoved"
                && e.message.event.goalInfo?.goalFunctor?.startsWith(aimFunctor)
            )
        }
        const goalSuspended = logBefore.findLast(e =>
            e.message.type === "GoalSuspended"
            && e.message.event.goalInfo?.goalFunctor?.startsWith(aimFunctor)
        )
        extraEvent = goalRemoved || goalSuspended
        // If no goal event, check for state deadline BeliefAdded
        if (!extraEvent && normInfo.stateDeadline?.value) {
            const dlFunctor = normInfo.stateDeadline.value.includes("(")
                ? normInfo.stateDeadline.value.split("(")[0]
                : normInfo.stateDeadline.value
            extraEvent = logBefore.findLast(e =>
                e.message.type === "BeliefAdded"
                && e.message.event.beliefInfo?.functor?.startsWith(dlFunctor)
            )
        }
    } else if (normInfo.normType === "prohibition") {
        // For prohibition: GoalRemoved(achieved) means agent completed the prohibited goal
        const aimFunctor = normInfo.aim?.includes("(") ? normInfo.aim.split("(")[0] : normInfo.aim
        let goalAchieved = logBefore.findLast(e =>
            e.message.type === "GoalRemoved"
            && e.message.event.goalInfo?.goalFunctor?.startsWith(aimFunctor)
            && (e.message.event.result === "achieved" || e.message.event.goalStates === "achieved")
        )
        if (!goalAchieved) {
            goalAchieved = logAfter.find(e =>
                e.message.type === "GoalRemoved"
                && e.message.event.goalInfo?.goalFunctor?.startsWith(aimFunctor)
                && (e.message.event.result === "achieved" || e.message.event.goalStates === "achieved")
            )
        }
        // Fallback: find the violating action
        if (!goalAchieved) {
            extraEvent = logBefore.findLast(e =>
                (e.message.type === "SelectPlanEvent"
                    && e.message.event.event?.startsWith(aimFunctor))
                || (e.message.type === "IntentionCreated"
                    && e.message.event.intentionInfo?.trigger?.startsWith(aimFunctor))
                || (e.message.type === "GoalCreated"
                    && e.message.event.goalInfo?.goalFunctor?.startsWith(aimFunctor))
                || (e.message.type === "ExecutedDeed"
                    && e.message.event.deedInfo?.term?.startsWith(aimFunctor))
            )
        } else {
            extraEvent = goalAchieved
        }
    }

    const explanation = [activatedEvent, extraEvent].filter(Boolean)

    const r = str => {
        if (str == null) return ""
        const s = typeof str === "object" ? (str.type || str.name || str.id || JSON.stringify(str)) : String(str)
        return s.replace(/_/g, " ").replace(/[()]/g, " ").replace(/"/g, "").replace(/\s+/g, " ").trim()
    }
    const rSanction = s => r(typeof s === "object" && s !== null ? (s.type || s.name || s.id || s.sanction || "") : String(s ?? "").replace(/^s_/, ""))

    const sanctionsPart = normInfo.ifUnfulfilledSanctions.length > 0
        ? normInfo.ifUnfulfilledSanctions.map(rSanction).join(", ")
        : "none defined"

    const type = "Norm Unfulfilled"
    let description
    if (normInfo.normType === "obligation") {
        description = r(normInfo.agent) + " violated obligation " + r(normName)
            + "failed to achieve " + r(normInfo.aim) + " before the deadline"
            + "sanctions: " + sanctionsPart
    } else {
        description = r(normInfo.agent) + " violated prohibition " + r(normName)
            + "performed the forbidden action " + r(normInfo.aim)
            + "sanctions: " + sanctionsPart
    }

    return (
        <Event type={type} description={description}
               timestamp={props.event.timestamp} filter={props.filter}
               log={props.log} level={Level.DESIGN} explanation={explanation}/>
    )
}

export default NormUnfulfilled
