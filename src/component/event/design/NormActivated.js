import Event from "../Event"
import {Level} from "../../../model/Level"

function NormActivated(props) {
    const normInfo = props.event.message.event.normInfo
    const normName = ((normInfo.normId.match(/norm (\S+):/)?.[1] ?? normInfo.normId)).replace(/^n_/, "")

    const activationStr = normInfo.activationCondition.value
    const maintenanceStr = normInfo.maintenanceCondition.value

    const r = str => {
        if (str == null) return ""
        const s = typeof str === "object" ? (str.type || str.name || str.id || JSON.stringify(str)) : String(str)
        return s.replace(/_/g, " ").replace(/[()]/g, " ").replace(/"/g, "").replace(/\s+/g, " ").trim()
    }
    const rSanction = s => r(typeof s === "object" && s !== null ? (s.type || s.name || s.id || s.sanction || "") : String(s ?? "").replace(/^s_/, ""))

    const deadlinePart = normInfo.timeDeadline.value
        || normInfo.stateDeadline.value
        || "none"

    const sanctionsPart = normInfo.ifUnfulfilledSanctions.length > 0
        ? normInfo.ifUnfulfilledSanctions.map(rSanction).join(", ")
        : "none"

    const logBefore = props.log.slice(0, props.log.indexOf(props.event))

    const activationEvents = findConditionCauses(activationStr, logBefore)
    const maintenanceEvents = maintenanceStr && maintenanceStr !== activationStr
        ? findConditionCauses(maintenanceStr, logBefore) : []

    const aimFunctor = normInfo.aim?.includes("(") ? normInfo.aim.split("(")[0] : normInfo.aim
    const goalCreatedEvent = normInfo.normType === "obligation" && aimFunctor
        ? logBefore.findLast(e =>
            e.message.type === "GoalCreated"
            && e.message.event.goalInfo?.goalFunctor?.startsWith(aimFunctor))
        : null

    const explanation = [...activationEvents, ...maintenanceEvents, goalCreatedEvent].filter(Boolean)

    let description
    switch (normInfo.normType) {
        case "obligation":
            description = r(normInfo.agent) + " is obligated to " + r(normInfo.aim)
                + " because " + r(activationStr) + " became true (norm: " + r(normName) + ")"
                + (maintenanceStr && maintenanceStr !== activationStr ? "stays active while: " + r(maintenanceStr) : "")
                + "deadline: " + deadlinePart
                + "sanctions if violated: " + sanctionsPart
            break
        case "prohibition":
            description = r(normInfo.agent) + " is prohibited from performing " + r(normInfo.aim)
                + " because " + r(activationStr) + " became true (norm: " + r(normName) + ")"
                + (maintenanceStr && maintenanceStr !== activationStr ? "stays active while: " + r(maintenanceStr) : "")
                + "deadline: " + deadlinePart
                + "sanctions if violated: " + sanctionsPart
            break
        case "permission":
            description = r(normInfo.agent) + " is permitted to " + r(normInfo.aim)
                + " while " + r(activationStr) + " holds (norm: " + r(normName) + ")"
                + (maintenanceStr && maintenanceStr !== activationStr ? "permitted while: " + r(maintenanceStr) : "")
                + "expires: " + (normInfo.timeDeadline.value || normInfo.stateDeadline.value || "when condition drops")
            break
        default:
            description = "Norm " + r(normName) + " activated for " + r(normInfo.agent)
    }

    const type = "Norm Activated"

    return (
        <Event type={type} description={description}
               timestamp={props.event.timestamp} filter={props.filter}
               log={props.log} level={Level.DESIGN} explanation={explanation}/>
    )
}

function findConditionCauses(conditionStr, logBefore) {
    if (!conditionStr || conditionStr.trim() === "true") return []

    const functors = [...conditionStr.matchAll(/\b(not[\s(]+)?([a-z][a-z_]*)\s*\(/g)]
        .map(m => ({ functor: m[2], negated: !!m[1] }))
        .filter(({ functor }) => functor !== "not")

    return functors.map(({ functor, negated }) =>
        logBefore.findLast(e => {
            const t = e.message.type
            const f = e.message.event.beliefInfo?.functor
            return negated
                ? (t === "BeliefRemoved" || t === "BeliefFromSrcRemoved") && f === functor
                : (t === "BeliefAdded" || t === "BeliefFromSrcAdded") && f === functor
        })
    ).filter(Boolean)
}

export default NormActivated
