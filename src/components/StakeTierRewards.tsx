import React from 'react';
import { motion } from 'framer-motion';
import { ArrowUp, Crown, Star } from 'lucide-react';
import { Stagger, StaggerItem, Tilt, fadeUp, slideFrom } from '@/components/ScrollEffects';

interface Reward {
  name: string;
  tier: string;
  amount: string;
  icon: React.ReactNode;
  color: string;
}

const oldRewards: Reward[] = [
  {
    name: 'GOLD',
    tier: '',
    amount: '₱5,000',
    icon: <Star className="h-7 w-7 fill-yellow-300 text-yellow-200" />,
    color: 'text-yellow-300',
  },
  {
    name: 'PLATINUM',
    tier: 'TIER I',
    amount: '₱15,000',
    icon: <Star className="h-7 w-7 fill-cyan-300 text-cyan-200" />,
    color: 'text-cyan-300',
  },
  {
    name: 'PLATINUM',
    tier: 'TIER II',
    amount: '₱25,000',
    icon: <Star className="h-7 w-7 fill-cyan-300 text-cyan-200" />,
    color: 'text-cyan-300',
  },
  {
    name: 'PLATINUM',
    tier: 'TIER III',
    amount: '₱35,000',
    icon: <Crown className="h-7 w-7 fill-cyan-300 text-cyan-200" />,
    color: 'text-cyan-300',
  },
  {
    name: 'PLATINUM',
    tier: 'TIER IV',
    amount: '₱50,000',
    icon: <Star className="h-7 w-7 fill-cyan-300 text-cyan-200" />,
    color: 'text-cyan-300',
  },
];

const newRewards: Reward[] = [
  {
    name: 'GOLD',
    tier: '',
    amount: '₱5,000',
    icon: <Star className="h-7 w-7 fill-cyan-300 text-cyan-200" />,
    color: 'text-cyan-300',
  },
  {
    name: 'PLATINUM',
    tier: 'TIER I',
    amount: '₱15,000',
    icon: <Star className="h-7 w-7 fill-cyan-300 text-cyan-200" />,
    color: 'text-cyan-300',
  },
  {
    name: 'PLATINUM',
    tier: 'TIER II',
    amount: '₱25,000',
    icon: <Star className="h-7 w-7 fill-cyan-300 text-cyan-200" />,
    color: 'text-cyan-300',
  },
  {
    name: 'PLATINUM',
    tier: 'TIER III',
    amount: '₱50,000',
    icon: <Crown className="h-7 w-7 fill-yellow-300 text-yellow-200" />,
    color: 'text-yellow-300',
  },
  {
    name: 'PLATINUM',
    tier: 'TIER IV',
    amount: '₱100,000',
    icon: <Star className="h-7 w-7 fill-yellow-300 text-yellow-200" />,
    color: 'text-yellow-300',
  },
];

const RewardRow: React.FC<{ reward: Reward; upgraded?: string }> = ({ reward, upgraded }) => (
  <div className="flex min-h-[112px] items-center gap-4 rounded-2xl border border-cyan-400/35 bg-[#030b14]/90 px-4 py-4 sm:px-6">
    <div className="flex h-[74px] w-[74px] shrink-0 items-center justify-center rounded-xl border border-white/15 bg-black/25">
      {reward.icon}
    </div>
    <div className="min-w-0 flex-1">
      <p className={`truncate text-xl font-black tracking-wide ${reward.color}`}>{reward.name}</p>
      <p className="flex items-center gap-2 text-lg font-bold text-slate-400">
        {reward.tier || 'BASE TIER'}
        {upgraded && <ArrowUp className="h-5 w-5 rounded bg-green-500/20 p-0.5 text-green-500" />}
      </p>
    </div>
    <div className="shrink-0 text-right">
      <p className="text-3xl font-black tracking-tight text-white sm:text-4xl">{reward.amount}</p>
      <p className="text-right text-sm font-bold uppercase tracking-wide text-slate-400">Reward</p>
      {upgraded && (
        <motion.p
          animate={{ scale: [1, 1.06, 1] }}
          transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
          className="mt-2 rounded-lg border border-green-500/30 bg-green-950/60 px-2 py-1 text-sm font-black text-green-500"
        >
          ▲ +{upgraded}
        </motion.p>
      )}
    </div>
  </div>
);

const StakeTierRewards: React.FC = () => (
  <section id="stake-tier-rewards" className="relative overflow-hidden px-4 py-16 text-white sm:px-8 lg:px-12">
    <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_72%_50%,rgba(205,212,224,0.12),transparent_38%),radial-gradient(circle_at_25%_55%,rgba(251,191,36,0.08),transparent_36%)]" />
    <div className="relative mx-auto max-w-7xl">
      <motion.h2
        variants={fadeUp}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, amount: 0.5 }}
        className="mx-auto mb-12 max-w-5xl text-center text-4xl font-black uppercase italic leading-[0.95] tracking-tight text-white sm:text-6xl lg:text-7xl">
        <span className="block">Stake Tier</span>
        <span className="block bg-gradient-to-b from-violet-200 via-violet-400 to-violet-600 bg-clip-text text-transparent">Rewards Update</span>
      </motion.h2>

      <div className="grid gap-8 lg:grid-cols-2 lg:gap-14">
        <div className="relative rounded-2xl border border-cyan-400/50 bg-[#020912]/75 p-4 pt-0 shadow-[0_0_24px_rgba(251,191,36,0.12)] sm:p-5 sm:pt-0">
          <h3 className="mx-auto -mt-6 mb-6 w-fit rounded-lg border border-slate-500/40 bg-gradient-to-b from-slate-700 to-slate-900 px-10 py-2 text-xl font-black uppercase text-slate-100 shadow-lg sm:text-2xl">Old Reward</h3>
          <Stagger className="space-y-5">
            {oldRewards.map((reward) => (
              <StaggerItem key={reward.tier} variants={slideFrom(-40)}>
                <Tilt max={5} className="rounded-2xl">
                  <RewardRow reward={reward} />
                </Tilt>
              </StaggerItem>
            ))}
          </Stagger>
        </div>

        <div className="relative rounded-2xl border border-violet-400/50 bg-violet-950/10 p-4 pt-0 shadow-[0_0_32px_rgba(205,212,224,0.2)] sm:p-5 sm:pt-0">
          <motion.div
            initial={{ opacity: 0, scale: 0, rotate: -40 }}
            whileInView={{ opacity: 1, scale: 1, rotate: -6 }}
            viewport={{ once: true }}
            transition={{ type: 'spring', stiffness: 260, damping: 12, delay: 0.5 }}
            className="absolute -right-2 -top-5 z-10 rounded-sm bg-gradient-to-r from-violet-500 to-violet-300 px-5 py-2 text-lg font-black uppercase italic text-black shadow-[0_0_18px_rgba(205,212,224,0.4)]"
          >
            Upgraded!
          </motion.div>
          <h3 className="mx-auto -mt-6 mb-6 w-fit rounded-lg border border-violet-300/40 bg-gradient-to-b from-violet-500 to-violet-700 px-10 py-2 text-xl font-black uppercase text-white shadow-[0_0_18px_rgba(205,212,224,0.35)] sm:text-2xl">New Reward</h3>
          <Stagger className="space-y-5" delay={0.15}>
            {newRewards.map((reward, index) => (
              <StaggerItem key={reward.tier || reward.name} variants={slideFrom(40)}>
                <Tilt max={5} className="rounded-2xl">
                  <RewardRow reward={reward} upgraded={index === 3 ? '₱15,000' : index === 4 ? '₱50,000' : undefined} />
                </Tilt>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </div>
    </div>
  </section>
);

export default StakeTierRewards;
