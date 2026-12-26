/* guide: docs/PATCH-NOTES.md */
export default {
  title: 'Your game knows it’s yours',
  say: 'It kept asking which of you was real. It has been told. You are, probably.',
  fixed: [
    'When the connection dropped during an online save, the game could ask which game to keep, even with only one phone. Now it only asks when another phone really played on.',
    'That question no longer pops up in the middle of a fight.',
  ],
};
