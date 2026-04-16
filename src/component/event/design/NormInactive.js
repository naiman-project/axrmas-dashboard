import Event from "../Event"
import {Level} from "../../../model/Level"

function NormInactive(props) {
    const normInfo = props.event.message.event.normInfo
    const normName = ((normInfo.normId.match(/norm (\S+):/)?.[1] ?? normInfo.normId)).replace(/^n_/, "")

    const activatedType = normInfo.normType.charAt(0).toUpperCase()
        + normInfo.normType.slice(1) + "Activated"

    const logBefore = props.log.slice(0, props.log.indexOf(props.event))
    const maintenanceStr = normInfo.maintenanceCondition.value
    const activationStr = normInfo.activationCondition.value

    const activatedEvent = logBefore.findLast(e => e.message.type === activatedType
        && e.message.event.normInfo.normId === normInfo.normId)

    const maintenanceCauses = findInactiveCauses(maintenanceStr, logBefore)
    const activationCauses = activationStr && activationStr !== maintenanceStr
        ? findInactiveCauses(activationStr, logBefore) : []

    const explanation = [activatedEvent, ...maintenanceCauses, ...activationCauses]

    const r = str => {
        if (str == null) return ""
        const s = typeof str === "object" ? (str.type || str.name || str.id || JSON.stringify(str)) : String(str)
        return s.replace(/_/g, " ").replace(/[()]/g, " ").replace(/"/g, "").replace(/\s+/g, " ").trim()
    }
    const rSanction = s => r(typeof s === "object" && s !== null ? (s.type || s.name || s.id || s.sanction || "") : String(s ?? "").replace(/^s_/, ""))

    const sanctionsPart = normInfo.ifInactiveSanctions.length > 0
        ? "sanctions: " + normInfo.ifInactiveSanctions.map(rSanction).join(", ")
        : ""

    const type = "Norm Inactive"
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

function findInactiveCauses(conditionStr, logBefore) {
    if (!conditionStr || conditionStr.trim() === "true") return []

    const functors = [...conditionStr.matchAll(/\b(not[\s(]+)?([a-z][a-z_]*)\s*\(/g)]
        .map(m => ({ functor: m[2], negated: !!m[1] }))
        .filter(({ functor }) => functor !== "not")

    return functors.map(({ functor, negated }) =>
        logBefore.findLast(e => {
            const t = e.message.type
            const f = e.message.event.beliefInfo?.functor
            return negated
                ? (t === "BeliefAdded" || t === "BeliefFromSrcAdded") && f === functor
                : (t === "BeliefRemoved" || t === "BeliefFromSrcRemoved") && f === functor
        })
    ).filter(Boolean)
}

export default NormInactive
