const { Pool } = require('pg');

const pool = new Pool({
  host: 'localhost',
  port: 5432,
  database: 'time_value',
  user: 'postgres',
  password: 'postgres'
});

// 将 question-templates.ts 的数据转换为数据库格式
const questions = [
  // t1 - 基本信息
  {
    id: 't1_name',
    content: '请问您叫什么名字？',
    hint: '您的真实姓名',
    answerMode: 'text',
    isOptional: false,
    options: [],
    followups: {
      f1: {
        id: 't1_name_meaning',
        content: '您的名字有什么特殊含义吗？',
        hint: '比如谁给您取的名字，为什么取这个名字',
        required: false
      }
    }
  },
  {
    id: 't1_age',
    content: '您今年多大年纪？',
    hint: '',
    answerMode: 'text',
    isOptional: false,
    options: [],
    followups: {}
  },
  {
    id: 't1_birthplace',
    content: '您的籍贯是哪里？',
    hint: '您出生或成长的地方',
    answerMode: 'text',
    isOptional: false,
    options: [],
    followups: {
      f2: {
        id: 't1_birthplace_memory',
        content: '您对家乡最深刻的记忆是什么？',
        hint: '',
        required: false
      }
    }
  },
  // t2 - 家庭背景
  {
    id: 't2_family',
    content: '您的家庭成员有哪些？',
    hint: '父母、兄弟姐妹等',
    answerMode: 'text',
    isOptional: false,
    options: [],
    followups: {
      f3: {
        id: 't2_family_influence',
        content: '家人对您的人生有什么影响？',
        hint: '',
        required: false
      }
    }
  },
  {
    id: 't2_parents_occupation',
    content: '您的父母是做什么的？',
    hint: '',
    answerMode: 'text',
    isOptional: true,
    options: [],
    followups: {
      f4: {
        id: 't2_parents_influence',
        content: '父母的职业对您有什么影响？',
        hint: '',
        required: false
      }
    }
  },
  // t3 - 成长经历
  {
    id: 't3_childhood',
    content: '您的童年是怎样度过的？',
    hint: '',
    answerMode: 'text',
    isOptional: false,
    options: [],
    followups: {
      f5: {
        id: 't3_childhood_event',
        content: '童年有什么特别难忘的事情吗？',
        hint: '',
        required: false
      }
    }
  },
  {
    id: 't3_education',
    content: '您接受过什么样的教育？',
    hint: '',
    answerMode: 'hybrid',
    isOptional: true,
    options: [
      { label: '没有上过学', value: 'none' },
      { label: '小学', value: 'primary' },
      { label: '初中', value: 'middle' },
      { label: '高中', value: 'high' },
      { label: '大学', value: 'college' },
      { label: '其他', value: 'other' }
    ],
    followups: {
      f6: {
        id: 't3_education_impact',
        content: '教育经历对您有什么影响？',
        hint: '',
        required: false
      }
    }
  },
  // t4 - 学艺经历
  {
    id: 't4_start',
    content: '您是什么时候开始学习这门技艺的？',
    hint: '',
    answerMode: 'text',
    isOptional: false,
    options: [],
    followups: {
      f7: {
        id: 't4_start_reason',
        content: '为什么会选择学习这门技艺？',
        hint: '',
        required: false
      }
    }
  },
  {
    id: 't4_teacher',
    content: '您的师傅是谁？',
    hint: '',
    answerMode: 'text',
    isOptional: false,
    options: [],
    followups: {
      f8: {
        id: 't4_teacher_story',
        content: '您和师傅之间有什么难忘的故事？',
        hint: '',
        required: false
      }
    }
  },
  {
    id: 't4_learning_process',
    content: '学艺的过程是怎样的？',
    hint: '',
    answerMode: 'text',
    isOptional: false,
    options: [],
    followups: {
      f9: {
        id: 't4_hardest_part',
        content: '学艺过程中最难的是什么？',
        hint: '',
        required: false
      }
    }
  },
  // t5 - 技艺特点
  {
    id: 't5_craft_name',
    content: '您从事的是什么技艺？',
    hint: '',
    answerMode: 'text',
    isOptional: false,
    options: [],
    followups: {
      f10: {
        id: 't5_craft_history',
        content: '这门技艺有多长的历史？',
        hint: '',
        required: false
      }
    }
  },
  {
    id: 't5_craft_features',
    content: '您的技艺有什么特点？',
    hint: '',
    answerMode: 'text',
    isOptional: false,
    options: [],
    followups: {
      f11: {
        id: 't5_unique_skill',
        content: '您有什么独门绝技吗？',
        hint: '',
        required: false
      }
    }
  },
  // t6 - 代表作品
  {
    id: 't6_masterpiece',
    content: '您最满意的作品是什么？',
    hint: '',
    answerMode: 'text',
    isOptional: false,
    options: [],
    followups: {
      f12: {
        id: 't6_masterpiece_story',
        content: '这件作品背后有什么故事？',
        hint: '',
        required: false
      },
      f13: {
        id: 't6_creation_time',
        content: '创作这件作品花了多长时间？',
        hint: '',
        required: false
      }
    }
  },
  {
    id: 't6_awards',
    content: '您获得过什么奖项或荣誉吗？',
    hint: '',
    answerMode: 'hybrid',
    isOptional: true,
    options: [
      { label: '有', value: 'yes' },
      { label: '没有', value: 'no' }
    ],
    followups: {
      f14: {
        id: 't6_award_feeling',
        content: '获奖时您的心情如何？',
        hint: '',
        required: false
      }
    }
  },
  // t7 - 困难挑战
  {
    id: 't7_difficulties',
    content: '从事这门技艺遇到过什么困难？',
    hint: '',
    answerMode: 'text',
    isOptional: false,
    options: [],
    followups: {
      f15: {
        id: 't7_overcome',
        content: '您是如何克服这些困难的？',
        hint: '',
        required: false
      }
    }
  },
  {
    id: 't7_market',
    content: '市场环境对您有什么影响？',
    hint: '',
    answerMode: 'text',
    isOptional: true,
    options: [],
    followups: {
      f16: {
        id: 't7_market_change',
        content: '您如何应对市场的变化？',
        hint: '',
        required: false
      }
    }
  },
  // t8 - 传承愿景
  {
    id: 't8_successor',
    content: '您有徒弟吗？',
    hint: '',
    answerMode: 'hybrid',
    isOptional: false,
    options: [
      { label: '有', value: 'yes' },
      { label: '没有', value: 'no' }
    ],
    followups: {
      f17: {
        id: 't8_teaching',
        content: '您是如何教徒弟的？',
        hint: '',
        required: false
      }
    }
  },
  {
    id: 't8_future',
    content: '您对这门技艺的未来有什么期望？',
    hint: '',
    answerMode: 'text',
    isOptional: false,
    options: [],
    followups: {
      f18: {
        id: 't8_worry',
        content: '您最担心的是什么？',
        hint: '',
        required: false
      }
    }
  },
  // t9 - 日常生活
  {
    id: 't9_daily',
    content: '您平时的一天是怎样度过的？',
    hint: '',
    answerMode: 'text',
    isOptional: false,
    options: [],
    followups: {
      f19: {
        id: 't9_work_time',
        content: '您每天花多少时间在技艺上？',
        hint: '',
        required: false
      }
    }
  },
  {
    id: 't9_hobby',
    content: '除了技艺，您还有什么爱好？',
    hint: '',
    answerMode: 'text',
    isOptional: true,
    options: [],
    followups: {}
  },
  // t10 - 重要时刻
  {
    id: 't10_turning_point',
    content: '您人生中最重要的转折点是什么？',
    hint: '',
    answerMode: 'text',
    isOptional: false,
    options: [],
    followups: {
      f20: {
        id: 't10_turning_impact',
        content: '这个转折点对您有什么影响？',
        hint: '',
        required: false
      }
    }
  },
  {
    id: 't10_proudest',
    content: '您最自豪的事情是什么？',
    hint: '',
    answerMode: 'text',
    isOptional: false,
    options: [],
    followups: {}
  },
  // t11 - 人际关系
  {
    id: 't11_friends',
    content: '您有什么好朋友吗？',
    hint: '',
    answerMode: 'hybrid',
    isOptional: true,
    options: [
      { label: '有', value: 'yes' },
      { label: '没有', value: 'no' }
    ],
    followups: {
      f21: {
        id: 't11_friend_story',
        content: '您和朋友之间有什么难忘的故事？',
        hint: '',
        required: false
      }
    }
  },
  {
    id: 't11_community',
    content: '您在社区或行业中的角色是什么？',
    hint: '',
    answerMode: 'text',
    isOptional: true,
    options: [],
    followups: {}
  },
  // t12 - 价值观念
  {
    id: 't12_values',
    content: '您认为人生中最重要的是什么？',
    hint: '',
    answerMode: 'text',
    isOptional: false,
    options: [],
    followups: {
      f22: {
        id: 't12_values_source',
        content: '这些观念是从哪里来的？',
        hint: '',
        required: false
      }
    }
  },
  {
    id: 't12_motto',
    content: '您有什么人生格言吗？',
    hint: '',
    answerMode: 'text',
    isOptional: true,
    options: [],
    followups: {}
  },
  // t13 - 社会变迁
  {
    id: 't13_changes',
    content: '您见证了哪些社会变化？',
    hint: '',
    answerMode: 'text',
    isOptional: false,
    options: [],
    followups: {
      f23: {
        id: 't13_impact',
        content: '这些变化对您有什么影响？',
        hint: '',
        required: false
      }
    }
  },
  {
    id: 't13_technology',
    content: '现代科技对您的技艺有什么影响？',
    hint: '',
    answerMode: 'text',
    isOptional: true,
    options: [],
    followups: {}
  },
  // t14 - 健康状况
  {
    id: 't14_health',
    content: '您的身体状况如何？',
    hint: '',
    answerMode: 'hybrid',
    isOptional: true,
    options: [
      { label: '很好', value: 'good' },
      { label: '还可以', value: 'ok' },
      { label: '不太好', value: 'bad' }
    ],
    followups: {
      f24: {
        id: 't14_health_impact',
        content: '健康状况对您的工作有什么影响？',
        hint: '',
        required: false
      }
    }
  },
  // t15 - 经济状况
  {
    id: 't15_income',
    content: '您的技艺能维持生活吗？',
    hint: '',
    answerMode: 'hybrid',
    isOptional: true,
    options: [
      { label: '可以', value: 'yes' },
      { label: '不能', value: 'no' },
      { label: '勉强', value: 'barely' }
    ],
    followups: {
      f25: {
        id: 't15_income_change',
        content: '收入情况有什么变化吗？',
        hint: '',
        required: false
      }
    }
  },
  // t16 - 寄语后人
  {
    id: 't16_message',
    content: '您想对年轻一代说些什么？',
    hint: '',
    answerMode: 'text',
    isOptional: false,
    options: [],
    followups: {
      f26: {
        id: 't16_hope',
        content: '您希望年轻人如何看待传统技艺？',
        hint: '',
        required: false
      }
    }
  },
  {
    id: 't16_legacy',
    content: '您希望留给后人什么？',
    hint: '',
    answerMode: 'text',
    isOptional: false,
    options: [],
    followups: {}
  }
];

async function updateQuestions() {
  try {
    await pool.query(
      `UPDATE questionnaires
       SET questions = $1::jsonb
       WHERE is_active = true`,
      [JSON.stringify(questions)]
    );
    console.log('✅ Questions updated successfully!');
    console.log(`Total questions: ${questions.length}`);
  } catch (error) {
    console.error('❌ Error updating questions:', error);
  } finally {
    await pool.end();
  }
}

updateQuestions();
