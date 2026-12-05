import React, { useState } from 'react';
import {
  ArrowLeft,
  Ban,
  Check,
  Coins,
  Cpu,
  Flame,
  Gem,
  Gift,
  Heart,
  MapPin,
  MessageSquare,
  Shield,
  Swords,
  Trophy,
  UserPlus,
  X,
} from 'lucide-react';
import { localizePlaceLabel, t } from '../data/i18n';
import { getDistrictSymbolGlyph, PLAYER_COLOR_PALETTES } from '../data/indianProfiles';
import { computePlayerLevel, computeRankTier, DEFAULT_CLANS } from '../data/socialMeta';
import {
  DistrictSymbolId,
  MatchFormat,
  PlayerColorKey,
  PlayerProfile,
} from '../types/game';

export interface InspectedPlayerSummary {
  id: string;
  displayName: string;
  stateName: string;
  districtName?: string;
  symbolGlyph?: string;
  districtSymbol?: DistrictSymbolId;
  colorKey?: PlayerColorKey;
  colorHex?: string;
  level?: number;
  mmr?: number;
  stars?: number;
  conqueredCount?: number;
  badgeLabel?: string;
  clanName?: string;
  isSelf?: boolean;
}

interface PlayerProfileModalProps {
  player: InspectedPlayerSummary | null;
  profile: PlayerProfile;
  onClose: () => void;
  onAddFriend: (player: InspectedPlayerSummary) => void;
  onOpenChat: (player: InspectedPlayerSummary) => void;
  onSendGift: (player: InspectedPlayerSummary, kind: 'GOLD' | 'SILVER' | 'TECH' | 'GEMS') => void;
  onInviteMatch: (player: InspectedPlayerSummary, format: MatchFormat) => void;
  onInviteClan?: (player: InspectedPlayerSummary) => void;
  onToggleBlock: (displayName: string) => void;
}

export const PlayerProfileModal: React.FC<PlayerProfileModalProps> = ({
  player,
  profile,
  onClose,
  onAddFriend,
  onOpenChat,
  onSendGift,
  onInviteMatch,
  onInviteClan,
  onToggleBlock,
}) => {
  const [statusNote, setStatusNote] = useState<string | null>(null);
  const [matchFmt, setMatchFmt] = useState<MatchFormat>('DUEL_1V1');

  if (!player) return null;

  const lang = profile.language;
  const isSelf =
    Boolean(player.isSelf) ||
    player.displayName.trim().toLowerCase() === profile.displayName.trim().toLowerCase();

  const lvlInfo = computePlayerLevel(profile.xp ?? 0);
  const rankTier = computeRankTier(
    profile.seasonPoints ?? 0,
    profile.conqueredStates.length,
    profile.contestedStates.length
  );

  const colorHex =
    player.colorHex ??
    (player.colorKey ? PLAYER_COLOR_PALETTES[player.colorKey]?.baseHex : undefined) ??
    '#2563EB';
  const symbolGlyph =
    player.symbolGlyph ??
    (player.districtSymbol ? getDistrictSymbolGlyph(player.districtSymbol) : '★');

  const displayLevel = isSelf ? lvlInfo.level : player.level ?? Math.max(2, Math.floor((player.mmr ?? 1000) / 280));
  const displayConquered = isSelf
    ? profile.conqueredStates.length
    : player.conqueredCount ?? Math.min(36, Math.max(1, Math.floor((player.stars ?? 24) / 6)));
  const displayBadge = isSelf ? `${rankTier.glyph} ${rankTier.label}` : player.badgeLabel ?? 'Regional Commander';

  const allClans = [...(profile.customClans ?? []), ...DEFAULT_CLANS];
  const playerClan = isSelf
    ? allClans.find((c) => c.id === profile.clanId)
    : allClans.find((c) => c.memberNames.includes(player.displayName));
  const myClan = allClans.find((c) => c.id === profile.clanId) ?? null;

  const isFriend = (profile.friends ?? []).some(
    (f) => f.displayName.toLowerCase() === player.displayName.toLowerCase()
  );
  const isBlocked = (profile.blockedPlayerNames ?? []).includes(player.displayName);

  // Everything shared by this player on the Social Wall
  const sharedPosts = (profile.socialPosts ?? []).filter(
    (p) =>
      p.authorName.toLowerCase() === player.displayName.toLowerCase() ||
      (isSelf && p.resharedBySelf)
  );

  const placeText = localizePlaceLabel(
    player.districtName || (isSelf ? profile.districtName : player.stateName),
    player.stateName,
    lang
  );

  return (
    <div className="fixed inset-0 z-[60] bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
      <div className="bg-white w-full max-w-xl max-h-[90vh] rounded-2xl border border-slate-200 shadow-2xl flex flex-col overflow-hidden">
        {/* Header Banner */}
        <div className="px-4 sm:px-5 py-4 bg-slate-900 text-white flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={onClose}
              className="px-2.5 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-white text-xs font-bold flex items-center gap-1 cursor-pointer shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>{t(lang, 'back')}</span>
            </button>
            <div
              className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl flex items-center justify-center text-2xl sm:text-3xl shrink-0 border-2 border-white/80 shadow"
              style={{ backgroundColor: colorHex }}
            >
              {symbolGlyph}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-lg font-extrabold font-display truncate">
                  {player.displayName}
                </h2>
                <span className="px-2 py-0.5 rounded-md bg-amber-400 text-slate-950 text-[10px] font-extrabold">
                  Lv.{displayLevel}
                </span>
              </div>
              <div className="text-xs text-slate-300 flex items-center gap-1.5 mt-0.5 truncate">
                <MapPin className="w-3.5 h-3.5 text-orange-400 shrink-0" />
                <span className="truncate">{placeText}</span>
              </div>
              <div className="text-[11px] text-amber-300 font-bold mt-0.5">
                {displayBadge}
                {playerClan ? ` · [${playerClan.tag}] ${playerClan.name}` : ''}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t(lang, 'close')}
            className="w-8 h-8 rounded-lg hover:bg-white/15 flex items-center justify-center text-slate-200 cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 overflow-y-auto space-y-4">
          {/* Stats Strip */}
          <div className="grid grid-cols-3 gap-2.5 text-center">
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
              <div className="text-[11px] font-bold text-slate-500">MMR Rating</div>
              <div className="text-lg font-extrabold text-slate-900 tabular-nums mt-0.5">
                {isSelf ? profile.mmr : player.mmr ?? 1080}
              </div>
            </div>
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200">
              <div className="text-[11px] font-bold text-emerald-700">States Won</div>
              <div className="text-lg font-extrabold text-emerald-800 tabular-nums mt-0.5">
                {displayConquered}/36
              </div>
            </div>
            <div className="p-3 rounded-xl bg-amber-50 border border-amber-200">
              <div className="text-[11px] font-bold text-amber-700">Arena Stars</div>
              <div className="text-lg font-extrabold text-amber-800 tabular-nums mt-0.5">
                ★ {isSelf ? profile.stars : player.stars ?? 34}
              </div>
            </div>
          </div>

          {isSelf && (
            <div className="p-3.5 rounded-xl bg-blue-50 border border-blue-200 space-y-1.5">
              <div className="flex items-center justify-between text-xs font-extrabold text-blue-950">
                <span>
                  Level {lvlInfo.level} Commander Progress
                </span>
                <span className="tabular-nums">
                  {lvlInfo.currentXp} XP {lvlInfo.nextLevelXp ? `/ ${lvlInfo.nextLevelXp}` : '(MAX)'}
                </span>
              </div>
              <div className="w-full h-2 rounded-full bg-blue-100 overflow-hidden">
                <div
                  className="h-full bg-blue-600 rounded-full transition-all"
                  style={{ width: `${lvlInfo.progressPct}%` }}
                />
              </div>
            </div>
          )}

          {statusNote && (
            <div className="px-3.5 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-bold text-emerald-800">
              {statusNote}
            </div>
          )}

          {/* Direct Player Interactions (Non-Self) */}
          {!isSelf && (
            <div className="space-y-3 p-4 rounded-xl bg-slate-50 border border-slate-200">
              <div className="flex flex-wrap items-center gap-2">
                {!isFriend ? (
                  <button
                    type="button"
                    onClick={() => {
                      onAddFriend(player);
                      setStatusNote(`Added ${player.displayName} to Friends!`);
                    }}
                    className="px-3 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold flex items-center gap-1.5 hover:bg-slate-800 cursor-pointer"
                  >
                    <UserPlus className="w-3.5 h-3.5" />
                    <span>{t(lang, 'addFriend')}</span>
                  </button>
                ) : (
                  <span className="px-3 py-2 rounded-xl bg-emerald-100 text-emerald-800 text-xs font-bold flex items-center gap-1.5">
                    <Check className="w-3.5 h-3.5" />
                    <span>{t(lang, 'addedFriend')}</span>
                  </span>
                )}

                <button
                  type="button"
                  onClick={() => {
                    onOpenChat(player);
                    onClose();
                  }}
                  className="px-3 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold flex items-center gap-1.5 hover:bg-blue-700 cursor-pointer"
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span>Chat</span>
                </button>

                {myClan && onInviteClan && (
                  <button
                    type="button"
                    onClick={() => {
                      onInviteClan(player);
                      setStatusNote(`Sent Clan Invite [${myClan.tag}] to ${player.displayName}!`);
                    }}
                    className="px-3 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold flex items-center gap-1.5 hover:bg-indigo-700 cursor-pointer"
                  >
                    <Shield className="w-3.5 h-3.5" />
                    <span>Invite to Clan</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    onToggleBlock(player.displayName);
                    setStatusNote(
                      isBlocked
                        ? `Unblocked ${player.displayName}`
                        : `Blocked ${player.displayName}`
                    );
                  }}
                  className={`ml-auto px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
                    isBlocked
                      ? 'bg-slate-200 text-slate-800'
                      : 'bg-red-50 border border-red-200 text-red-700 hover:bg-red-100'
                  }`}
                >
                  <Ban className="w-3.5 h-3.5" />
                  <span>{isBlocked ? 'Unblock' : 'Block'}</span>
                </button>
              </div>

              {/* Match Challenge Strip */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200">
                <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700">
                  <Swords className="w-4 h-4 text-orange-600" />
                  <span>Match Challenge:</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <select
                    value={matchFmt}
                    onChange={(e) => setMatchFmt(e.target.value as MatchFormat)}
                    className="px-2 py-1 rounded-lg border border-slate-300 bg-white text-xs font-bold text-slate-800"
                  >
                    <option value="DUEL_1V1">1v1 Duel</option>
                    <option value="TEAM_2V2">2v2 Team</option>
                    <option value="ARENA_4P">4P Arena</option>
                  </select>
                  <button
                    type="button"
                    onClick={() => {
                      onInviteMatch(player, matchFmt);
                      onClose();
                    }}
                    className="px-3 py-1.5 rounded-lg btn-tactile-green text-white text-xs font-bold cursor-pointer"
                  >
                    Battle Now
                  </button>
                </div>
              </div>

              {/* Send Gift Strip */}
              <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-slate-200">
                <span className="text-[11px] font-bold text-slate-600 flex items-center gap-1 mr-1">
                  <Gift className="w-3.5 h-3.5 text-amber-600" />
                  Gift:
                </span>
                <button
                  type="button"
                  disabled={profile.coins < 50}
                  onClick={() => {
                    onSendGift(player, 'GOLD');
                    setStatusNote(`Sent 50 Gold Coins to ${player.displayName}!`);
                  }}
                  className="px-2.5 py-1 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 text-[11px] font-bold flex items-center gap-1 disabled:opacity-40 cursor-pointer"
                >
                  <Coins className="w-3 h-3" /> 50 Gold
                </button>
                <button
                  type="button"
                  disabled={(profile.silverCoins ?? 0) < 100}
                  onClick={() => {
                    onSendGift(player, 'SILVER');
                    setStatusNote(`Sent 100 Silver Coins to ${player.displayName}!`);
                  }}
                  className="px-2.5 py-1 rounded-lg bg-white border border-slate-300 text-slate-700 text-[11px] font-bold disabled:opacity-40 cursor-pointer"
                >
                  100 Silver
                </button>
                <button
                  type="button"
                  disabled={(profile.upgradeTokens ?? 0) < 5}
                  onClick={() => {
                    onSendGift(player, 'TECH');
                    setStatusNote(`Sent 5 Tech Tokens to ${player.displayName}!`);
                  }}
                  className="px-2.5 py-1 rounded-lg bg-blue-50 border border-blue-200 text-blue-800 text-[11px] font-bold flex items-center gap-1 disabled:opacity-40 cursor-pointer"
                >
                  <Cpu className="w-3 h-3" /> 5 Tech
                </button>
                <button
                  type="button"
                  disabled={profile.gems < 5}
                  onClick={() => {
                    onSendGift(player, 'GEMS');
                    setStatusNote(`Sent 5 Gems to ${player.displayName}!`);
                  }}
                  className="px-2.5 py-1 rounded-lg bg-violet-50 border border-violet-200 text-violet-800 text-[11px] font-bold flex items-center gap-1 disabled:opacity-40 cursor-pointer"
                >
                  <Gem className="w-3 h-3" /> 5 Gems
                </button>
              </div>
            </div>
          )}

          {/* Shared on Social Wall */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-extrabold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                <Flame className="w-3.5 h-3.5 text-orange-500" />
                <span>Shared on Social Wall ({sharedPosts.length})</span>
              </h3>
              {isSelf && (
                <span className="text-[11px] text-slate-500 flex items-center gap-1">
                  <Trophy className="w-3 h-3 text-amber-500" />
                  Season {profile.seasonId ?? 1}
                </span>
              )}
            </div>

            {sharedPosts.length === 0 ? (
              <div className="p-4 rounded-xl bg-slate-50 border border-dashed border-slate-200 text-xs text-slate-500 text-center">
                No Social Wall posts shared yet by this player.
              </div>
            ) : (
              <div className="space-y-2">
                {sharedPosts.map((post) => (
                  <div
                    key={post.id}
                    className="p-3 rounded-xl border border-slate-200 bg-white space-y-1.5"
                  >
                    <p className="text-xs font-medium text-slate-800">{post.content}</p>
                    <div className="flex items-center gap-3 text-[11px] text-slate-500 tabular-nums">
                      <span className="flex items-center gap-1">
                        <Heart className="w-3 h-3 text-rose-500" /> {post.likes}
                      </span>
                      <span>🔥 {post.reactions?.fire ?? 0}</span>
                      <span>👏 {post.reactions?.clap ?? 0}</span>
                      <span>💬 {post.comments?.length ?? 0}</span>
                      <span className="ml-auto">🎁 {post.giftReceivedCount}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
