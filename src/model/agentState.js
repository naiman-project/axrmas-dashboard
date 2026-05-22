export const agentState = {
    intention: {},
    desire: {},
    speechAct: {tell: [], achieve: [], signal: []},
    belief: {self: [], percept: [], others: []},
    norm: {activated: {}, fulfilled: [], unfulfilled: [], inactivated: []}
}

export function resetState() {
    agentState.intention = {}
    agentState.belief = {self: [], percept: [], others: []}
    agentState.speechAct = {tell: [], achieve: [], signal: []}
    agentState.desire = {}
    agentState.norm = {activated: {}, fulfilled: [], unfulfilled: [], inactivated: []}
}

export function getIntentionReason(desire, intentionInfo) {
    const im = intentionInfo.intendedMeansInfo
    const id = intentionInfo.id
    let reason = ""

    if (im.length > 0) {
        let parent = intentionInfo.trigger

        if (parent) {
            if (agentState.speechAct.signal.includes(parent)) {
                reason = " created from the signal " + parent
            } else if (agentState.speechAct.tell.includes(parent)) {
                reason = " created from " + parent + " message"
            } else if (agentState.speechAct.achieve.includes(parent)) {
                reason = " created from intention int-" + id + "-" + parent
            } else if (agentState.belief.self.includes(parent)) {
                reason = " formed from the belief " + parent
            } else if (agentState.belief.percept.includes(parent)) {
                reason = " created from the perception of " + parent
            } else if (agentState.intention[id] && agentState.intention[id].includes(parent)) {
                reason = " created from intention int-" + id + "-" + parent

            }
        }
    }
    return reason
}

export function getCycleEvents(log, index) {
    const cycleStartedIdx = log.indexOf(log.slice(0, index).findLast(e => e.message.type === "ReasoningCycleStarted"))
    const cycleEndIdx = log.indexOf(log.slice(index).find(e => e.message.type === "ReasoningCycleStarted"))
    return log.slice(cycleStartedIdx, cycleEndIdx)
}

export function updateNormState(eventType, normInfo) {
    const normId = normInfo.normId
    switch (eventType) {
        case "ObligationActivated":
        case "ProhibitionActivated":
        case "PermissionActivated":
            agentState.norm.activated[normId] = normInfo
            break
        case "ObligationFulfilled":
        case "ProhibitionFulfilled":
            delete agentState.norm.activated[normId]
            agentState.norm.fulfilled.push(normId)
            break
        case "ObligationUnfulfilled":
        case "ProhibitionUnfulfilled":
            delete agentState.norm.activated[normId]
            agentState.norm.unfulfilled.push(normId)
            break
        case "ObligationInactivated":
        case "ProhibitionInactivated":
        case "PermissionInactivated":
            delete agentState.norm.activated[normId]
            agentState.norm.inactivated.push(normId)
            break
        default:
            break
    }
}

export function getActiveNormsForAgent(agent) {
    return Object.values(agentState.norm.activated).filter(n => n.agent === agent)
}
