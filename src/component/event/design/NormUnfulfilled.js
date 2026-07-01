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
        const aimFunctor = normInfo.aim?.includes("(") ? normInfo.aim.split("(")[0] : normInfo.aim
        let goalRemoved = logBefore.findLast(e =>
            e.message.type === "GoalRemoved"
            && e.message.event.goalInfo?.goalFunctor?.startsWith(aimFunctor)
            && (e.message.event.result === "failed" || e.message.event.result === "dropped"
                || e.message.event.goalStates === "failed" || e.message.event.goalStates === "dropped")
        )
        if (!goalRemoved) {
            goalRemoved = logAfter.find(e =>
                e.message.type === "GoalRemoved"
                && e.message.event.goalInfo?.goalFunctor?.startsWith(aimFunctor)
                && (e.message.event.result === "failed" || e.message.event.result === "dropped"
                    || e.message.event.goalStates === "failed" || e.message.event.goalStates === "dropped")
            )
        }
        const goalSuspended = logBefore.findLast(e =>
            e.message.type === "GoalSuspended"
            && e.message.event.goalInfo?.goalFunctor?.startsWith(aimFunctor)
        )
        extraEvent = goalRemoved || goalSuspended
    } else if (normInfo.normType === "prohibition") {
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
        extraEvent = goalAchieved || null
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
        description = r(normInfo.agent) + " violated the norm and " +" "
            + "failed to achieve " + r(normInfo.aim) + " before the deadline," +" "+ "therefore "
             + sanctionsPart +" applied"
    } else {
        description = r(normInfo.agent) + " violated prohibition " + r(normName)
            + "performed the forbidden action " + r(normInfo.aim) + " "
            + "sanctions: " + sanctionsPart
    }

    return (
        <Event type={type} description={description}
               timestamp={props.event.timestamp} filter={props.filter}
               log={props.log} level={Level.DESIGN} explanation={explanation}/>
    )
}

export default NormUnfulfilled
