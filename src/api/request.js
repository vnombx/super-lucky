import { Service } from "./service";

export function login(data) {
  return Service({
    url: "/address/login",
    method: "post",
    loading: false,
    data,
  });
}
export function isLoopInviter(inviter) {
  return Service({
    url: `/address/rel/${inviter}`,
    loading: false,
    method: "post",
  });
}
export function addressSelf() {
  return Service({
    url: `/address/self`,
    loading: false,
    method: "get",
  });
}
export function addressInfo() {
  return Service({
    url: `/address/info`,
    loading: false,
    method: "get",
  });
}
export function conf() {
  return Service({
    url: `/conf`,
    loading: false,
    method: "get",
  });
}
export function count9() {
  return Service({
    url: `/addressPublicRel/count9`,
    loading: false,
    method: "get",
  });
}
export function stakeRecordLast() {
  return Service({
    url: `/stakeRecord/last`,
    loading: false,
    method: "get",
  });
}
export function addressRelTeam() {
  return Service({
    url: `/addressRel/team`,
    loading: false,
    method: "get",
  });
}
export function totalClaim() {
  return Service({
    url: `/levelUpRewardRecord/totalClaim`,
    loading: false,
    method: "get",
  });
}
export function claimAll() {
  return Service({
    url: `/levelUpRewardRecord/claim/all`,
    loading: false,
    method: "post",
  });
}
export function levelUpRewardRecord(data) {
  return Service({
    url: `/levelUpRewardRecord/reward/page`,
    loading: false,
    method: "get",
    params: data,
  });
}
export function access() {
  return Service({
    url: `/access`,
    loading: false,
    method: "get",
  });
}
export function rewardRecordTotalReward() {
  return Service({
    url: `/rewardRecord/totalReward`,
    loading: false,
    method: "get",
  });
}
export function performance() {
  return Service({
    url: `/address/performance`,
    loading: false,
    method: "get",
  });
}
export function claim(data) {
  return Service({
    url: `/claim`,
    loading: true,
    method: "post",
    data: data,
  });
}
export function stakeRecordStake(data) {
  return Service({
    url: `/stakeRecord/stake`,
    method: "post",
    data: data,
  });
}
export function stakeRecord(data) {
  return Service({
    url: `/stakeRecord/page`,
    loading: false,
    method: "get",
    params: data,
  });
}
export function statementPage(data) {
  return Service({
    url: `/statement/page`,
    loading: false,
    method: "get",
    params: data,
  });
}
export function childrenPage(data) {
  return Service({
    url: `/address/children/page`,
    loading: false,
    method: "get",
    params: data,
  });
}
export function teamBurnRecord(data) {
  return Service({
    url: `/teamBurnRecord/page`,
    loading: false,
    method: "get",
  });
}
export function nodeReward(data) {
  return Service({
    url: `/statement/nodeReward`,
    loading: false,
    method: "get",
  });
}
export function levelReward(data) {
  return Service({
    url: `/statement/levelReward`,
    loading: false,
    method: "get",
  });
}
export function bfbReward(data) {
  return Service({
    url: `/statement/bfbReward`,
    loading: false,
    method: "get",
  });
}

export function stakeRecordId(id) {
  return Service({
    url: `/stakeRecord/${id}`,
  });
}
export function addressPublicRel(id) {
  return Service({
    url: `/addressPublicRel/count`,
  });
}
export function unStake(id) {
  return Service({
    url: `/stakeRecord/unStake/${id}`,
    method: "post",
  });
}
export function swap(data) {
  return Service({
    url: `/swap`,
    method: "post",
    data,
  });
}
export function community(params) {
  return Service({
    url: `/addressPublicRel/children`,
    method: "get",
    params: params,
  });
}
export function selfId(params) {
  return Service({
    url: `/addressPublicRel/self`,
    method: "get",
    params: params,
  });
}
export function teamCount(params) {
  return Service({
    url: `/address/teamCount`,
    method: "get",
    params: params,
  });
}
export function getAmountOut(data) {
  return Service({
    url: `/swap/getAmountOut`,
    method: "get",
    loading: true,
    params: data,
  });
}
export function claimFeeRate() {
  return Service({
    url: `/sysConf/claimFeeRate`,
    loading: false,
    method: "get",
  });
}
export function claimPage(data) {
  return Service({
    url: `/claim/page`,
    loading: false,
    method: "get",
    params: data,
  });
}
export function shanduiRecordPage(data) {
  return Service({
    url: `/swap/page`,
    loading: false,
    method: "get",
    params: data,
  });
}
export function childPage(data) {
  return Service({
    url: `/ido/child`,
    loading: false,
    method: "get",
    params: data,
  });
}
export function allNetInfo(data) {
  return Service({
    url: `/access/level1/rate`,
    loading: false,
    method: "get",
    params: data,
  });
}
export function levelLotteryPool() {
  return Service({
    url: `/conf/levelLotteryPool`,
    loading: false,
    method: "get",
  });
}
export function nodePerformance() {
  return Service({
    url: `/address/nodePerformance`,
    loading: false,
    method: "get",
  });
}
export function userLottery() {
  return Service({
    url: `/address/lottery`,
    loading: true,
    method: "post",
  });
}
export function userClaimLottery() {
  return Service({
    url: `/claim/lottery`,
    loading: false,
    method: "post",
  });
}
export function levelRewardRecord(data) {
  return Service({
    url: `/levelRewardRecord/page`,
    loading: false,
    method: "get",
    params: data,
  });
}
export function userLevelTeam() {
  return Service({
    url: `/address/levelTeam`,
    loading: false,
    method: "get",
  });
}

export function stakeReport() {
  return Service({
    url: `/stakeInfo/stakeReport`,
    loading: false,
    method: "get",
  });
}
export function accessSelf() {
  return Service({
    url: `/access/self`,
    loading: false,
    method: "get",
  });
}
export function accessTransfer(data) {
  return Service({
    url: `/access/transfer`,
    loading: false,
    data,
    method: "post",
  });
}
export function claimFrm() {
  return Service({
    url: `/claim/frm`,
    loading: false,
    method: "post",
  });
}
export function claimNfr() {
  return Service({
    url: `/claim/nfr`,
    loading: false,
    method: "post",
  });
}
export function claimNft() {
  return Service({
    url: `/claim/nft`,
    loading: false,
    method: "post",
  });
}
export function rewardRecordPage(data) {
  return Service({
    url: `/rewardRecord/page`,
    loading: false,
    method: "get",
    params: data,
  });
}
export function lotteryLast() {
  return Service({
    url: `/lottery/last`,
    loading: false,
    method: "get",
  });
}
export function lottery() {
  return Service({
    url: `/lottery`,
    loading: false,
    method: "post",
  });
}
export function lotteryRecordPage(data) {
  return Service({
    url: `/lotteryRecord/page`,
    loading: false,
    method: "get",
    params: data,
  });
}
export function addressIndex() {
  return Service({
    url: `/address/index`,
    loading: false,
    method: "get",
  });
}
export function stakeInfoPage(data) {
  return Service({
    url: `/stakeInfo/page`,
    loading: false,
    method: "get",
    params: data,
  });
}
export function dynamicPowerPage(data) {
  return Service({
    url: `/dynamicPower/page`,
    loading: false,
    method: "get",
    params: data,
  });
}
export function addressChildren(data) {
  return Service({
    url: `/address/children`,
    loading: false,
    method: "get",
    params: data,
  });
}
export function confVote() {
  return Service({
    url: `/conf/vote`,
    loading: false,
    method: "get",
  });
}
export function vote() {
  return Service({
    url: `/vote`,
    loading: false,
    method: "get",
  });
}
export function voteTypes(type) {
  return Service({
    url: `/vote/${type}`,
    loading: false,
    method: "post",
  });
}
export function starPower() {
  return Service({
    url: `/address/starPower`,
    loading: false,
    method: "get",
  });
}

export function rewardALL() {
  return Service({
    url: `/reward/rewardALL`,
    loading: false,
    method: "get",
  });
}
export function startTime() {
  return Service({
    url: `/conf/value/startTime`,
    loading: false,
    method: "get",
  });
}
export function rewardList() {
  return Service({
    url: `/reward/rewardList`,
    loading: false,
    method: "get",
  });
}
export function rewardFvm() {
  return Service({
    url: `/rewardFvm/rewardList`,
    loading: false,
    method: "get",
  });
}
export function price(type) {
  return Service({
    url: `/conf/value/tokenPrice`,
    loading: false,
    method: "get",
  });
}
export function rewardFcc() {
  return Service({
    url: `/reward/rewardFcc`,
    loading: false,
    method: "get",
  });
}
export function rewardPage(page) {
  return Service({
    url: `/reward/page`,
    loading: false,
    method: "get",
    params: page,
  });
}
export function rewardFvmTotal(page) {
  return Service({
    url: `/rewardFvm/rewardFvm`,
    loading: false,
    method: "get",
    params: page,
  });
}
export function childrenCount() {
  return Service({
    url: `/address/childrenCount`,
    loading: false,
    method: "get",
  });
}
export function stakeFvmPage(page) {
  return Service({
    url: `/stakeFvm/page`,
    loading: false,
    method: "get",
    params: page,
  });
}
export function rewardFvmPage(page) {
  return Service({
    url: `/rewardFvm/page`,
    loading: false,
    method: "get",
    params: page,
  });
}
export function fvmStakeMin() {
  return Service({
    url: `/conf/value/fvmStakeMin`,
    loading: false,
    method: "get",
  });
}
export function fvmStakeRate() {
  return Service({
    url: `/conf/value/fvmStakeRate`,
    loading: false,
    method: "get",
  });
}
export function nodeDto() {
  return Service({
    url: `/nodeDto`,
    loading: false,
    method: "get",
  });
}
export function bnbPrice() {
  return Service({
    url: `/sysConf/bnbPrice`,
    loading: false,
    method: "get",
  });
}
export function minPledge() {
  return Service({
    url: `/sysConf/minPledge`,
    loading: false,
    method: "get",
  });
}
export function cctPrice() {
  return Service({
    url: `/sysConf/cctPrice`,
    loading: false,
    method: "get",
  });
}
export function coin() {
  return Service({
    url: `/coin`,
    loading: false,
    method: "get",
  });
}
export function addressChild(data) {
  return Service({
    url: `/address/child`,
    loading: false,
    method: "get",
    params: data,
  });
}
export function validRecord() {
  return Service({
    url: `/pledgeRecord/validRecord`,
    loading: false,
    method: "get",
  });
}
export function pledgeRecord(page) {
  return Service({
    url: `/pledgeRecord/page`,
    loading: false,
    method: "get",
    params: page,
  });
}
export function childDto(page) {
  return Service({
    url: `/address/childDto`,
    loading: false,
    method: "get",
    params: page,
  });
}
export function order(data) {
  return Service({
    url: `/order`,
    loading: false,
    method: "post",
    data,
  });
}
export function orderPage(page) {
  return Service({
    url: `/order/page`,
    loading: false,
    method: "get",
    params: page,
  });
}
export function orderDel(id) {
  return Service({
    url: `/order/del/${id}`,
    loading: true,
    method: "post",
  });
}
export function orderPurchasePage(data) {
  return Service({
    url: `/orderPurchase/page`,
    loading: false,
    method: "get",
    params: data,
  });
}
export function transaction(data) {
  return Service({
    url: `/transaction`,
    loading: true,
    method: "post",
    data: data,
  });
}
export function userTransaction(data) {
  return Service({
    url: `/transactionLog`,
    loading: true,
    method: "post",
    data: data,
  });
}
export function transactionLog(data) {
  return Service({
    url: `/transaction/log/page`,
    loading: false,
    method: "get",
    params: data,
  });
}
export function totalReward(data) {
  return Service({
    url: `/reward/totalReward`,
    loading: false,
    method: "get",
    params: data,
  });
}
export function upgradeDetails(data) {
  return Service({
    url: `/address/upgradeDetails`,
    loading: false,
    method: "get",
    params: data,
  });
}
export function childValidateCount(data) {
  return Service({
    url: `/address/childValidateCount`,
    loading: false,
    method: "get",
    params: data,
  });
}
export function ccbMaxPrice() {
  return Service({
    url: `/sysConf/ccbMaxPrice`,
  });
}
export function volume() {
  return Service({
    url: `/orderPurchase/volume`,
  });
}
export function frozenRecord() {
  return Service({
    url: `/frozenRecord`,
  });
}
export function mint(data) {
  return Service({
    url: "/frozenInitBadge/mint",
    method: "post",
    loading: false,
    data,
  });
}
export function frozenInitBadgePage() {
  return Service({
    url: `/frozenInitBadge/page`,
  });
}
export function frozenBadgePrice() {
  return Service({
    url: `/sysConf/frozenBadgePrice`,
  });
}
export function phasePage(data) {
  return Service({
    url: `/private/sale/phase/page`,
    params: data,
  });
}
export function nodePage(data) {
  return Service({
    url: `/node/config/page`,
    params: data,
  });
}
export function nodeRecordPage(data) {
  return Service({
    url: `/user/node/record/page`,
    params: data,
  });
}
export function recordIsBuy() {
  return Service({
    url: `/user/node/record/isBuy`,
  });
}
export function saleOrderPage(data) {
  return Service({
    url: `/private/sale/order/page`,
    params: data,
  });
}
export function pointsBlc() {
  return Service({
    url: `/user-points-lots/balance`,
  });
}
export function teamTotal() {
  return Service({
    url: `/team-attest-record/teamTotal`,
  });
}
export function yzPage(data) {
  return Service({
    url: `/attest-record/page`,
    params: data,
  });
}
export function gxPage(data) {
  return Service({
    url: `/user-points-lots/page`,
    params: data,
  });
}
export function airdrop(data) {
  return Service({
    url: `/airdrop/index`,
    params: data,
  });
}
export function airdropClaim(data) {
  return Service({
    url: `/airdrop/claim`,
    method: "post",
    data,
  });
}
export function uploadlogo(data) {
  return Service({
    url: `/upload/logo`,
    method: "post",
    data,
  });
}
export function tokenApply(data) {
  return Service({
    url: `/token-listing/apply`,
    method: "post",
    data,
  });
}
export function bulletinBoard(data) {
  return Service({
    url: `/bulletinBoard/index`,
    params: data,
  });
}
export function noticeList(data) {
  return Service({
    url: `/notice/list`,
    params: data,
  });
}
export function noticeDetail(id) {
  return Service({
    url: `/notice/${id}`,
  });
}
export function teamAttestRecord(data) {
  return Service({
    url: `/team-attest-record/page`,
    params: data,
  });
}
export function accessBlc(data) {
  return Service({
    url: `/access/balance`,
    params: data,
  });
}
export function rechargePage(data) {
  return Service({
    url: `/recharge/page`,
    params: data,
  });
}
export function rechargeRecordPage(data) {
  return Service({
    url: `/rechargeRecord/page`,
    params: data,
  });
}
export function getByHashAndAddress(data) {
  return Service({
    url: `/attest-record/getByHashAndAddress`,
    params: data,
  });
}
export function teamAttestPage(data) {
  return Service({
    url: `/team-attest-record/page`,
    params: data,
  });
}
export function confTime() {
  return Service({
    url: "/conf/time",
    method: "get",
  });
}
export function liveUp() {
  return Service({
    url: "/addressPublicRel/liveUp",
    method: "post",
  });
}
export function rank() {
  return Service({
    url: "/activate/rank",
    method: "get",
  });
}
