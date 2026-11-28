export const SPORTS_CONFIG = {
  Cricket: {
    name: 'Cricket',
    primaryColor: '#00a8ff',
    icon: 'Target',
    metrics: [
      { key: 'STRIKE_RATE', label: 'Batting Strike Rate', unit: 'SR', defaultVal: 144, max: 200 },
      { key: 'BOWLING_SPEED', label: 'Bowling Velocity', unit: 'km/h', defaultVal: 136, max: 160 },
      { key: 'SHOT_PRECISION', label: 'Shot Precision & Timing', unit: '%', defaultVal: 92, max: 100 },
      { key: 'POWER_HITTING', label: 'Boundary Power Index', unit: 'pts', defaultVal: 88, max: 100 },
      { key: 'FIELDING_REFLEX', label: 'Fielding Reflex & Agility', unit: 'ms', defaultVal: 94, max: 100 },
      { key: 'TACTICAL_IQ', label: 'Match Awareness & Tactics', unit: 'pts', defaultVal: 90, max: 100 }
    ],
    previewTitle: 'BATSMAN / BOWLER INTEL'
  },
  Football: {
    name: 'Football',
    primaryColor: '#00ff88',
    icon: 'Activity',
    metrics: [
      { key: 'SPRINT_SPEED', label: 'Sprint Speed', unit: 'km/h', defaultVal: 94, max: 100 },
      { key: 'STAMINA', label: 'Stamina & Workrate', unit: 'pts', defaultVal: 88, max: 100 },
      { key: 'AGILITY', label: 'Dribbling & Agility', unit: 'pts', defaultVal: 91, max: 100 },
      { key: 'SHOT_POWER', label: 'Shot Power', unit: 'pts', defaultVal: 85, max: 100 },
      { key: 'TACTICAL_IQ', label: 'Tactical Vision', unit: 'pts', defaultVal: 92, max: 100 },
      { key: 'FINISHING', label: 'Clinical Finishing', unit: 'pts', defaultVal: 89, max: 100 }
    ],
    previewTitle: 'STRIKER / MIDFIELDER DOSSIER'
  },
  Basketball: {
    name: 'Basketball',
    primaryColor: '#ff8a00',
    icon: 'Trophy',
    metrics: [
      { key: 'VERTICAL_LEAP', label: 'Vertical Leap', unit: 'in', defaultVal: 92, max: 100 },
      { key: 'SHOOTING_ACCURACY', label: 'Shooting Accuracy', unit: '%', defaultVal: 87, max: 100 },
      { key: 'COURT_SPEED', label: 'Court Transition Speed', unit: 'pts', defaultVal: 90, max: 100 },
      { key: 'REBOUNDING', label: 'Defensive Rebounding', unit: 'pts', defaultVal: 84, max: 100 },
      { key: 'BALL_HANDLING', label: 'Ball Handling & Control', unit: 'pts', defaultVal: 93, max: 100 },
      { key: 'TACTICAL_IQ', label: 'Court Vision & IQ', unit: 'pts', defaultVal: 89, max: 100 }
    ],
    previewTitle: 'HOOPS PROFILE'
  },
  Badminton: {
    name: 'Badminton',
    primaryColor: '#ff007a',
    icon: 'Zap',
    metrics: [
      { key: 'SMASH_VELOCITY', label: 'Smash Velocity', unit: 'km/h', defaultVal: 95, max: 100 },
      { key: 'COURT_AGILITY', label: 'Court Agility', unit: 'pts', defaultVal: 93, max: 100 },
      { key: 'REACTION_REFLEX', label: 'Reaction Reflexes', unit: 'ms', defaultVal: 91, max: 100 },
      { key: 'DROP_PRECISION', label: 'Drop Shot Precision', unit: '%', defaultVal: 88, max: 100 },
      { key: 'STAMINA', label: 'Rally Endurance', unit: 'pts', defaultVal: 89, max: 100 },
      { key: 'TACTICAL_IQ', label: 'Tactical Deception', unit: 'pts', defaultVal: 92, max: 100 }
    ],
    previewTitle: 'RACKET TELEMETRY'
  },
  Athletics: {
    name: 'Athletics',
    primaryColor: '#ffd700',
    icon: 'Timer',
    metrics: [
      { key: 'ACCELERATION', label: '100m Acceleration', unit: 'pts', defaultVal: 96, max: 100 },
      { key: 'MAX_VELOCITY', label: 'Top-End Velocity', unit: 'km/h', defaultVal: 94, max: 100 },
      { key: 'EXPLOSIVE_POWER', label: 'Explosive Power', unit: 'pts', defaultVal: 91, max: 100 },
      { key: 'REACTION_TIME', label: 'Block Reaction Time', unit: 'ms', defaultVal: 95, max: 100 },
      { key: 'ENDURANCE', label: 'Anaerobic Endurance', unit: 'pts', defaultVal: 87, max: 100 },
      { key: 'FORM_CONSISTENCY', label: 'Kinematic Form Score', unit: 'pts', defaultVal: 90, max: 100 }
    ],
    previewTitle: 'TRACK ANALYTICS'
  },
  General: {
    name: 'General',
    primaryColor: '#00ff88',
    icon: 'User',
    metrics: [
      { key: 'SPEED', label: 'Speed & Acceleration', unit: 'pts', defaultVal: 90, max: 100 },
      { key: 'STAMINA', label: 'Stamina & Workrate', unit: 'pts', defaultVal: 88, max: 100 },
      { key: 'AGILITY', label: 'Agility & Coordination', unit: 'pts', defaultVal: 89, max: 100 },
      { key: 'POWER', label: 'Explosive Power', unit: 'pts', defaultVal: 86, max: 100 },
      { key: 'TACTICAL_IQ', label: 'Tactical Decision Making', unit: 'pts', defaultVal: 91, max: 100 },
      { key: 'EXECUTION', label: 'Technical Execution', unit: 'pts', defaultVal: 89, max: 100 }
    ],
    previewTitle: 'ATHLETE DOSSIER'
  }
};
