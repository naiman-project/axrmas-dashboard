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
    const maintenanceFunctor = maintenanceStr?.includes("(") ? maintenanceStr.split("(")[0] : maintenanceStr
    const activationFunctor = activationStr?.includes("(") ? activationStr.split("(")[0] : activationStr

    const activatedEvent = logBefore.findLast(e => e.message.type === activatedType
        && e.message.event.normInfo.normId === normInfo.normId)
    const maintenanceBeliefRemoved = logBefore.findLast(e => e.message.type === "BeliefRemoved"
        && e.message.event.beliefInfo.functor === maintenanceFunctor)
    const activationBeliefRemoved = logBefore.findLast(e => e.message.type === "BeliefRemoved"
        && e.message.event.beliefInfo.functor === activationFunctor)

    const explanation = [activatedEvent, maintenanceBeliefRemoved, activationBeliefRemoved].filter(Boolean)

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

export default NormInactive
