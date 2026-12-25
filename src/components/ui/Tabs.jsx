/**
 * Tab buttons + an animated panel.
 *   <Tabs tabs={[{ key, label, badge }]} active={key} onChange={setKey}>{content of the active tab}</Tabs>
 */
import { motion } from 'framer-motion';

export default function Tabs({ tabs, active, onChange, children }) {
  return (
    <>
      <div className="tabs" role="tablist">
        {tabs.map((tab) => (
          <button
            key={tab.key} role="tab" aria-selected={tab.key === active}
            className={`tab ${tab.key === active ? 'is-active' : ''}`} onClick={() => onChange(tab.key)}
          >
            {tab.label}{tab.badge ? ` (${tab.badge})` : ''}
          </button>
        ))}
      </div>
      <motion.div key={active} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }}>
        {children}
      </motion.div>
    </>
  );
}
