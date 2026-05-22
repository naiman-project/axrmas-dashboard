import Event from "../Event"
import {Level} from "../../../model/Level"

function NormInactivated(props) {
    const normInfo = props.event.message.event.normInfo
    const normName = ((normInfo.normId.match(/norm (\S+):/)?.[1] ?? normInfo.normId)).replace(/^n_/, "")

    const activatedType = normInfo.normType.charAt(0).toUpperCase()
        + normInfo.normType.slice(1) + "Activated"

    const eventIdx = props.log.indexOf(props.event)
    const logBefore = props.log.slice(0, eventIdx)
    const logAfterWindow = props.log.slice(eventIdx + 1, eventIdx + 15)
    const maintenanceStr = normInfo.maintenanceCondition.value
    const activationStr = normInfo.activationCondition.value

    const activatedEvent = logBefore.findLast(e => e.message.type === activatedType
        && e.message.event.normInfo.normId === normInfo.normId)

    const maintenanceCauses = findInactiveCauses(maintenanceStr, logBefore, logAfterWindow)
    const activationCauses = activationStr && activationStr !== maintenanceStr
        ? findInactiveCauses(activationStr, logBefore, logAfterWindow) : []

    // For obligations: GoalRemoved (failed/dropped) or GoalSuspended also cause ObligationInactivated
    let goalRemovedEvent = null
    let goalSuspendedEvent = null
    if (normInfo.normType === "obligation") {
        const aimFunctor = normInfo.aim?.includes("(") ? normInfo.aim.split("(")[0] : normInfo.aim
        goalRemovedEvent = aimFunctor
            ? logBefore.findLast(e =>
                e.message.type === "GoalRemoved" &&
                e.message.event.goalInfo?.goalFunctor?.startsWith(aimFunctor) &&
                (e.message.event.result === "failed" || e.message.event.result === "dropped" ||
                 e.message.event.goalStates === "failed" || e.message.event.goalStates === "dropped"))
            : null
        goalSuspendedEvent = aimFunctor
            ? logBefore.findLast(e =>
                e.message.type === "GoalSuspended" &&
                e.message.event.goalInfo?.goalFunctor?.startsWith(aimFunctor))
            : null
    }

    const explanation = [activatedEvent, ...maintenanceCauses, ...activationCauses, goalRemovedEvent, goalSuspendedEvent].filter(Boolean)

    const r = str => {
        if (str == null) return ""
        const s = typeof str === "object" ? (str.type || str.name || str.id || JSON.stringify(str)) : String(str)
        return s.replace(/_/g, " ").replace(/[()]/g, " ").replace(/"/g, "").replace(/\s+/g, " ").trim()
    }
    const rSanction = s => r(typeof s === "object" && s !== null ? (s.type || s.name || s.id || s.sanction || "") : String(s ?? "").replace(/^s_/, ""))

    const sanctionsPart = normInfo.ifInactiveSanctions.length > 0
        ? "sanctions: " + normInfo.ifInactiveSanctions.map(rSanction).join(", ")
        : ""

    const type = "Norm Inactivated"
    const description = "The " + normInfo.normType + " " + r(normName)
        + " for " + r(normInfo.agent) + " to " + r(normInfo.aim)
        + " has expired or its condition " + r(normInfo.maintenanceCondition.value) + " no longer holds"
        + sanctionsPart

    return (
        <Event type={type} description={description}
               timestamp={props.event.timestamp} filter={props.filter}
               log={props.log} level={Level.DESIGN} explanation={explanation}/>
    )
}

function findInactiveCauses(conditionStr, logBefore, logAfterWindow = []) {
    if (!conditionStr || conditionStr.trim() === "true") return []

    // Handles both functor(args) and zero-arity bare predicates like picker_ready
    const functors = conditionStr.includes("(")
        ? [...conditionStr.matchAll(/\b(not[\s(]+)?([a-z][a-z_]*)\s*\(/g)]
            .map(m => ({ functor: m[2], negated: !!m[1] }))
            .filter(({ functor }) => functor !== "not")
        : [{ functor: conditionStr.trim().replace(/^not\s+/, "").trim(),
             negated: /^not\s/.test(conditionStr.trim()) }]
            .filter(({ functor }) => functor && functor !== "true")

    return functors.map(({ functor, negated }) => {
        const matches = e => {
            const t = e.message.type
            const f = e.message.event.beliefInfo?.functor
            return negated
                ? (t === "BeliefAdded" || t === "BeliefFromSrcAdded") && f === functor
                : (t === "BeliefRemoved" || t === "BeliefFromSrcRemoved") && f === functor
        }
        return logBefore.findLast(matches) ?? logAfterWindow.find(matches) ?? null
    }).filter(Boolean)
}

export default NormInactivated
