/**
 * Orbiso - Czech microcopy (cs-CZ)
 * Podle dokumentace §22
 */

export const messages = {
  // Timeline
  'timeline.weeks.label': 'Časová osa týdne',
  'timeline.tasks.label': 'Časová osa úkolů',
  'timeline.milestone.start': 'Začátek',
  'timeline.milestone.end': 'Konec',
  'timeline.state.done': 'Hotovo',
  'timeline.state.in_progress': 'Probíhá',
  'timeline.state.planned': 'Plánováno',
  'timeline.state.late': 'Zpožděno',
  'timeline.state.blocked': 'Blokováno',
  'timeline.tooltip.range': '{from}–{to}',
  'timeline.legend.done': 'Hotovo',
  'timeline.legend.inprogress': 'Probíhá',
  'timeline.legend.planned': 'Plánováno',
  'timeline.weeks.plan': 'Plán: {value} úkolu / týden ({tasks} úkolů / {weeks} týdny)',

  // Status (unified keys for task states)
  'status.planned': 'Plánováno',
  'status.in_progress': 'Probíhá',
  'status.done': 'Hotovo',
  'status.todo': 'Plánováno', // Fallback for legacy todo state

  // Action items
  'actions.header': 'Vaše akční položky',
  'actions.section.required': 'Povinné bloky',
  'actions.section.meta': 'Meta & kvalita',
  'actions.section.qa': 'QA před publikací',
  'actions.item.resolve': 'Označit jako hotové',
  'actions.item.open': 'Otevřít detail',
  'actions.live.resolved': 'Položka označena jako hotová.',

  // Stepper
  'stepper.title': 'Postup',
  'stepper.current': 'Aktuální krok',
  'stepper.done': 'Hotovo',
  'stepper.blocked': 'Blokováno',
  'stepper.confirm': 'Potvrdit dokončení kroku',
  'stepper.tooltip.confirm': 'Hotovo',
  'stepper.badge.done': 'Hotovo',
  'stepper.badge.todo': 'Čeká',

  // Task cards
  'task.toggleDone': 'Označit tento úkol jako hotový',
  'task.markDone': 'Označit úkol jako hotový',
  'task.unmarkDone': 'Odebrat označení – chci ještě pokračovat na úkolu',
  'task.upload': 'Nahrát soubor',
  'task.openDetail': 'Otevřít detail',
  'task.addContent': '+ Přidat obsah',
  'task.addContent.video': 'Nahrát video',
  'task.addContent.pdf': 'Nahrát PDF',
  'task.addContent.checklist': 'Přidat checklist',
  'task.addContent.link': 'Přidat odkaz',
  'task.addContent.quiz': '(placeholder) Kvíz',
  'task.addContent.form': '(placeholder) Dotazník',
  'upload.accepted': 'Přijímáme PDF/DOC/DOCX',
  'upload.convertNote': 'Dokument bude v demu převeden do PDF',
  'upload.live.completed': 'Soubor nahrán',

  // KPI cards
  'kpi.introPack': 'Úvodní balíček',
  'kpi.thoughtRecord': 'Záznam myšlenek',
  'kpi.relaxation': 'Relaxace a dýchání',
  'kpi.restructuring': 'Kognitivní restrukturalizace',
  'kpi.homework': 'Domácí úkoly',
  'kpi.publishReadiness': 'Publikace modulu',
  'kpi.caption.remainingSlots': 'Zbývá nahrát {n} soubor(y)',
  'kpi.caption.checklist': 'Zbývá {n} úkol(ů)',
  'kpi.caption.gates': 'Po splnění ještě {n} krok(ů) můžete publikovat',

  // Welcome & Activity
  'welcome.title': 'Vítejte, {name}',
  'welcome.motto': 'Každý krok se počítá.',
  'activity.title': 'Poslední aktivity',
  'activity.viewAll': 'Zobrazit vše',

  // Dialog
  'dialog.changeState.title': 'Změnit stav úkolu?',
  'dialog.changeState.desc': 'Jste si opravdu jistý, že chcete změnit stav úkolu?',
  'dialog.confirm': 'Ano',
  'dialog.cancel': 'Ne',

  // Live announcements
  'live.taskDone': 'Úkol byl označen jako hotový.',
  'live.taskUndone': 'Úkol byl vrácen do rozpracovaného stavu.',

  // Progress
  'progress.prepared': 'Připraveno: {done} z {total} úkolů ({pct} %).',

  // A11y
  'a11y.pie.alt': 'Hotovo {done}% z {total}%',
  'a11y.progress.alt': 'Postup: {value}%',
  'a11y.timeline.milestone': 'Milník {label} dne {date}',
} as const;

export type MessageKey = keyof typeof messages;

// Simple interpolation helper
export function t(key: MessageKey, params?: Record<string, string | number>): string {
  let text: string = messages[key] || key;
  if (params) {
    Object.entries(params).forEach(([k, v]) => {
      text = text.replace(`{${k}}`, String(v));
    });
  }
  return text;
}
