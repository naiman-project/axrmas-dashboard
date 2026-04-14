import React from "react"
import Event from "../Event"
import {Level} from "../../../model/Level"

function NormActivated(props) {
    const normInfo = props.event.message.event.normInfo
    const normName = ((normInfo.normId.match(/norm (\S+):/)?.[1] ?? normInfo.normId)).replace(/^n_/, "")

    const activationStr = normInfo.activationCondition.value
    const maintenanceStr = normInfo.maintenanceCondition.value
    const activationFunctor = activationStr?.includes("(") ? activationStr.split("(")[0] : activationStr
    const maintenanceFunctor = maintenanceStr?.includes("(") ? maintenanceStr.split("(")[0] : maintenanceStr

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
    const activationBelief = logBefore.findLast(e => e.message.type === "BeliefAdded"
        && e.message.event.beliefInfo.functor === activationFunctor)
    const maintenanceBelief = maintenanceFunctor !== activationFunctor
        ? logBefore.findLast(e => e.message.type === "BeliefAdded"
            && e.message.event.beliefInfo.functor === maintenanceFunctor)
        : null

    const explanation = [activationBelief, maintenanceBelief].filter(Boolean)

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

export default NormActivated
