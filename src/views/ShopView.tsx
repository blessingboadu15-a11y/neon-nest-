import React, { useMemo, useState } from 'react';
import {
  Bot,
  Check,
  Coins,
  Crown,
  Eye,
  Feather,
  Flame,
  Shield,
  Sparkles,
} from 'lucide-react';
import { AGENT_SHOP_ITEMS, ShopGearItem } from '../data/missionsData';
import { CyberGameState } from '../hooks/useCyberArcadeState';
import { useNeonNest } from '../context/NeonNestContext';

const GearIcon: React.FC<{ icon: ShopGearItem['icon']; className?: string }> = ({
  icon,
  className,
}) => {
  switch (icon) {
    case 'shield':
      return <Shield className={className} />;
    case 'owl':
      return <Feather className={className} />;
    case 'bot':
      return <Bot className={className} />;
    case 'spark':
      return <Sparkles className={className} />;
    case 'cape':
      return <Flame className={className} />;
    case 'visor':
      return <Eye className={className} />;
    case 'crown':
      return <Crown className={className} />;
    case 'fox':
      return <Sparkles className={className} />;
  }
};

export const ShopView: React.FC<{
  gameState: CyberGameState;
  onBuyOrEquip: (id: string) => 'bought' | 'equipped' | 'insufficient';
}> = ({ gameState, onBuyOrEquip }) => {
  const { pushToast } = useNeonNest();
  const [filter, setFilter] = useState<'All' | 'Character' | 'Outfit' | 'Accessory'>('All');

  const items = useMemo(() => {
    if (filter === 'All') return AGENT_SHOP_ITEMS;
    return AGENT_SHOP_ITEMS.filter((i) => i.category === filter);
  }, [filter]);

  const handleAction = (item: ShopGearItem) => {
    const res = onBuyOrEquip(item.id);
    if (res === 'bought') {
      pushToast(`Unlocked ${item.name}!`, 'Equipped on your agent profile.');
    } else if (res === 'equipped') {
      pushToast(`Equipped ${item.name}`, 'Active across your Neon Nest agent card.');
    } else {
      pushToast(
        'Need more coins',
        `Complete Cybersecurity Missions or Cyber Arcade games to earn ${item.price} coins.`,
        'info'
      );
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1.5">
          <p className="text-xs font-semibold text-[#C4B5FD]">Agent Customization</p>
          <h1 className="font-display text-3xl font-bold">Agent Gear Shop</h1>
          <p className="text-sm text-[#AAB4CC]">
            Spend coins earned from Cybersecurity Missions and Cyber Arcade cases to unlock gear and emblems.
          </p>
        </div>
        <div className="rounded-xl bg-[#151C35] border border-[#22D3EE]/35 px-4 py-2.5 flex items-center gap-2 text-sm font-bold tabular-nums text-[#22D3EE]">
          <Coins className="w-4 h-4" />
          <span>{gameState.coins} Coins</span>
        </div>
      </div>

      <div className="flex items-center gap-1 p-1 rounded-xl bg-[#10162B] border border-white/8 w-fit">
        {(['All', 'Character', 'Outfit', 'Accessory'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setFilter(tab)}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap min-h-[36px] ${
              filter === tab ? 'bg-[#8B5CF6] text-white' : 'text-[#AAB4CC] hover:text-white'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {items.map((item) => {
          const owned = gameState.ownedGear.includes(item.id);
          const equipped = gameState.equippedGear === item.id;
          const canAfford = gameState.coins >= item.price;

          return (
            <div
              key={item.id}
              className={`rounded-2xl bg-[#151C35]/95 border p-5 flex flex-col justify-between gap-4 ${
                equipped ? 'border-[#22D3EE]/60' : 'border-white/10'
              }`}
            >
              <div className="space-y-3">
                <div
                  className="w-14 h-14 rounded-2xl flex items-center justify-center bg-[#10162B] border border-white/10"
                  style={{ color: item.accent }}
                >
                  <GearIcon icon={item.icon} className="w-7 h-7" />
                </div>
                <div>
                  <p className="text-[11px] text-[#AAB4CC]">{item.category}</p>
                  <h2 className="font-display text-base font-bold text-[#F8FAFC] mt-0.5">
                    {item.name}
                  </h2>
                  <p className="text-xs text-[#AAB4CC] mt-1 leading-relaxed">{item.description}</p>
                </div>
              </div>

              <button
                onClick={() => handleAction(item)}
                className={`h-10 w-full rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                  equipped
                    ? 'bg-[#34D399]/18 text-[#34D399] border border-[#34D399]/40'
                    : owned
                    ? 'bg-white/8 hover:bg-white/14 text-[#F8FAFC]'
                    : canAfford
                    ? 'bg-[#8B5CF6] hover:bg-[#A855F7] text-white'
                    : 'bg-[#10162B] text-[#AAB4CC] border border-white/8'
                }`}
              >
                {equipped ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    <span>Equipped</span>
                  </>
                ) : owned ? (
                  <span>Equip</span>
                ) : (
                  <span className="tabular-nums">Unlock · {item.price} coins</span>
                )}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};
