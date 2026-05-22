import PlanAdded from "./implementation/planEvent/PlanAdded";
import ExecutedDeed from "./implementation/actionEvent/ExecutedDeed";
import ExternalActionFinished from "./implementation/actionEvent/ExternalActionFinished";
import ExternalActionTriggered from "./implementation/actionEvent/ExternalActionTriggered";
import InternalActionFinished from "./implementation/actionEvent/InternalActionFinished";
import BeliefFromSrcAdded from "./implementation/beliefEvent/BeliefFromSrcAdded";
import BeliefAdded from "./implementation/beliefEvent/BeliefAdded";
import BeliefFromSrcRemoved from "./implementation/beliefEvent/BeliefFromSrcRemoved";
import BeliefRemoved from "./implementation/beliefEvent/BeliefRemoved";
import GoalCreated from "./implementation/goalEvent/GoalCreated";
import GoalRemoved from "./implementation/goalEvent/GoalRemoved";
import GoalSuspended from "./implementation/goalEvent/GoalSuspended";
import GoalResumed from "./implementation/goalEvent/GoalResumed";
import IntentionCreated from "./implementation/intentionEvent/IntentionCreated";
import IntentionRemoved from "./implementation/intentionEvent/IntentionRemoved";
import IntentionSuspended from "./implementation/intentionEvent/IntentionSuspended";
import IntentionWaiting from "./implementation/intentionEvent/IntentionWaiting";
import NewPercept from "./implementation/perceptEvent/NewPercept";
import PlanRemoved from "./implementation/planEvent/PlanRemoved";
import SelectPlanEvent from "./implementation/planEvent/SelectPlanEvent";
import ReasoningCycleStarted from "./implementation/reasoningCycleEvent/ReasoningCycleStarted";
import NewAgentSignal from "./implementation/signalEvent/NewAgentSignal";
import NewArtifactSignal from "./implementation/signalEvent/NewArtifactSignal";
import MailBoxMessages from "./implementation/speechActMessageEvent/MailBoxMessages";
import NewSpeechActMessage from "./implementation/speechActMessageEvent/NewSpeechActMessage";
import SelectedMessage from "./implementation/speechActMessageEvent/SelectedMessage";
import SendMessage from "./implementation/speechActMessageEvent/SendMessage";
import PlanSelected from "./implementation/goalEvent/PlanSelected";

import ObligationActivated from "./implementation/normEvent/ObligationActivated";
import ObligationFulfilled from "./implementation/normEvent/ObligationFulfilled";
import ObligationUnfulfilled from "./implementation/normEvent/ObligationUnfulfilled";
import ObligationInactivated from "./implementation/normEvent/ObligationInactivated";
import ProhibitionActivated from "./implementation/normEvent/ProhibitionActivated";
import ProhibitionFulfilled from "./implementation/normEvent/ProhibitionFulfilled";
import ProhibitionUnfulfilled from "./implementation/normEvent/ProhibitionUnfulfilled";
import ProhibitionInactivated from "./implementation/normEvent/ProhibitionInactivated";
import PermissionActivated from "./implementation/normEvent/PermissionActivated";
import PermissionInactivated from "./implementation/normEvent/PermissionInactivated";
import SanctionRuleApplicable from "./implementation/normEvent/SanctionRuleApplicable";
import SanctionCreatedImpl from "./implementation/normEvent/SanctionCreated";

import GoalAchievedAndRemoved from "./design/GoalAchievedAndRemoved";
import ActionExecuted from "./design/ActionExecuted";
import NewBelief from "./design/NewBelief";
import BDIBeliefRemoved from "./design/BeliefRemoved";
import NewIntention from "./design/NewIntention";
import NewGoal from "./design/NewGoal";
import IntentionAccomplishedFailed from "./design/IntentionAccomplishedFailed";
import NormActivated from "./design/NormActivated";
import NormFulfilled from "./design/NormFulfilled";
import NormUnfulfilled from "./design/NormUnfulfilled";
import NormInactivated from "./design/NormInactivated";
import SanctionCreatedDesign from "./design/SanctionCreated";

const EventMapping = {
    ExecutedDeed: {implementation: <ExecutedDeed/>, design: <></>},
    ExternalActionFinished: {implementation: <ExternalActionFinished/>, design: <ActionExecuted/>},
    ExternalActionTriggered: {implementation: <ExternalActionTriggered/>, design: <></>},
    InternalActionFinished: {implementation: <InternalActionFinished/>, design: <></>},
    BeliefAdded: {implementation: <BeliefAdded/>, design: <NewBelief/>},
    BeliefFromSrcAdded: {implementation: <BeliefFromSrcAdded/>, design: <></>},
    BeliefFromSrcRemoved: {implementation: <BeliefFromSrcRemoved/>, design: <></>},
    BeliefRemoved: {implementation: <BeliefRemoved/>, design: <BDIBeliefRemoved/>},
    GoalCreated: {implementation: <GoalCreated/>, design: <NewGoal/>},
    GoalRemoved: {implementation: <GoalRemoved/>, design: <GoalAchievedAndRemoved/>},
    GoalSuspended: {implementation: <GoalSuspended/>, design: <></>},
    GoalResumed: {implementation: <GoalResumed/>, design: <></>},
    PlanSelected: {implementation: <PlanSelected/>, design: <></>},
    IntentionCreated: {implementation: <IntentionCreated/>, design: <NewIntention/>},
    IntentionRemoved: {implementation: <IntentionRemoved/>, design: <IntentionAccomplishedFailed/>},
    IntentionSuspended: {implementation: <IntentionSuspended/>, design: <></>},
    IntentionWaiting: {implementation: <IntentionWaiting/>, design: <></>},
    NewPercept: {implementation: <NewPercept/>, design: <></>},
    PlanAdded: {implementation: <PlanAdded/>, design: <></>},
    PlanRemoved: {implementation: <PlanRemoved/>, design: <></>},
    SelectPlanEvent: {implementation: <SelectPlanEvent/>, design: <></>},
    ReasoningCycleStarted: {implementation: <ReasoningCycleStarted/>, design:  <></>},
    NewAgentSignal: {implementation: <NewAgentSignal/>, design: <></>},
    NewArtifactSignal: {implementation: <NewArtifactSignal/>, design: <></>},
    MailBoxMessages: {implementation: <MailBoxMessages/>, design: <></>},
    NewSpeechActMessage: {implementation: <NewSpeechActMessage/>, design: <></>},
    SelectedMessage: {implementation: <SelectedMessage/>, design: <></>},
    SendMessage: {implementation: <SendMessage/>, design: <ActionExecuted/>},

    ObligationActivated:    {implementation: <ObligationActivated/>,    design: <NormActivated/>},
    ObligationFulfilled:    {implementation: <ObligationFulfilled/>,    design: <NormFulfilled/>},
    ObligationUnfulfilled:  {implementation: <ObligationUnfulfilled/>,  design: <NormUnfulfilled/>},
    ObligationInactivated:  {implementation: <ObligationInactivated/>,  design: <NormInactivated/>},
    ProhibitionActivated:   {implementation: <ProhibitionActivated/>,   design: <NormActivated/>},
    ProhibitionFulfilled:   {implementation: <ProhibitionFulfilled/>,   design: <NormFulfilled/>},
    ProhibitionUnfulfilled: {implementation: <ProhibitionUnfulfilled/>, design: <NormUnfulfilled/>},
    ProhibitionInactivated: {implementation: <ProhibitionInactivated/>, design: <NormInactivated/>},
    PermissionActivated:    {implementation: <PermissionActivated/>,    design: <NormActivated/>},
    PermissionInactivated:  {implementation: <PermissionInactivated/>,  design: <NormInactivated/>},
    SanctionRuleApplicable:    {implementation: <SanctionRuleApplicable/>,    design: <></>},
    SanctionCreated:        {implementation: <SanctionCreatedImpl/>,    design: <SanctionCreatedDesign/>},

};

export default EventMapping;
