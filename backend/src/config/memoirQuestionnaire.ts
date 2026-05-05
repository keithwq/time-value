export type AnswerMode = 'single' | 'multi' | 'text' | 'hybrid';

export interface MemoirQuestionOption {
  label: string;
  value: string;
  followUpQuestions?: MemoirQuestionNode[];
}

export interface MemoirQuestionNode {
  id: string;
  content: string;
  hint?: string;
  answerMode: AnswerMode;
  inputKind?: 'short' | 'long';
  options?: MemoirQuestionOption[];
  followUpQuestions?: MemoirQuestionNode[];
  required?: boolean;
  canSkip?: boolean;
  maxLength?: number;
  placeholder?: string;
}

export interface MemoirRootQuestion extends MemoirQuestionNode {
  title: string;
  description: string;
  icon: string;
  branchDepthLimits: Record<string, number>;
  phase: 'opening' | 'journey' | 'present' | 'blessing';
}

interface MemoirQuestionnaire {
  title: string;
  description: string;
  version: number;
  questions: MemoirRootQuestion[];
}

function option(
  value: string,
  label: string,
  followUpQuestions?: MemoirQuestionNode[]
): MemoirQuestionOption {
  return {
    label,
    value,
    ...(followUpQuestions ? { followUpQuestions } : {}),
  };
}

function textNode(
  id: string,
  content: string,
  overrides: Partial<MemoirQuestionNode> = {}
): MemoirQuestionNode {
  return {
    id,
    content,
    answerMode: 'text',
    maxLength: 600,
    inputKind: 'long',
    placeholder: '您可以慢慢说，我来替您记下来。',
    ...overrides,
  };
}

function singleNode(
  id: string,
  content: string,
  options: MemoirQuestionOption[],
  overrides: Partial<MemoirQuestionNode> = {}
): MemoirQuestionNode {
  return {
    id,
    content,
    answerMode: 'single',
    options,
    ...overrides,
  };
}

function multiNode(
  id: string,
  content: string,
  options: MemoirQuestionOption[],
  overrides: Partial<MemoirQuestionNode> = {}
): MemoirQuestionNode {
  return {
    id,
    content,
    answerMode: 'multi',
    options,
    ...overrides,
  };
}

export function hybridNode(
  id: string,
  content: string,
  options: MemoirQuestionOption[],
  overrides: Partial<MemoirQuestionNode> = {}
): MemoirQuestionNode {
  return {
    id,
    content,
    answerMode: 'hybrid',
    options,
    maxLength: 400,
    placeholder: '如果您愿意，也可以补充说几句。',
    ...overrides,
  };
}

function seq(...nodes: MemoirQuestionNode[]): MemoirQuestionNode[] {
  if (nodes.length === 0) {
    return [];
  }

  for (let index = 0; index < nodes.length - 1; index += 1) {
    nodes[index].followUpQuestions = [...(nodes[index].followUpQuestions || []), nodes[index + 1]];
  }

  return [nodes[0]];
}

function walkMemoirNode(
  node: MemoirQuestionNode,
  visitor: (node: MemoirQuestionNode) => void
): void {
  visitor(node);

  node.followUpQuestions?.forEach(child => walkMemoirNode(child, visitor));
  node.options?.forEach(optionItem => {
    optionItem.followUpQuestions?.forEach(child => walkMemoirNode(child, visitor));
  });
}

function findMemoirNode(root: MemoirQuestionNode, id: string): MemoirQuestionNode | undefined {
  let found: MemoirQuestionNode | undefined;

  walkMemoirNode(root, node => {
    if (!found && node.id === id) {
      found = node;
    }
  });

  return found;
}

function setNodeContent(
  root: MemoirQuestionNode,
  id: string,
  content: string,
  overrides: Partial<MemoirQuestionNode> = {}
): void {
  const node = findMemoirNode(root, id);
  if (!node) {
    return;
  }

  node.content = content;
  Object.assign(node, overrides);
}

void setNodeContent;

const fatherImpressionOptions = [
  option('steady', '稳重'),
  option('serious', '严肃'),
  option('capable', '能干'),
  option('strict', '要求严'),
  option('responsible', '有担当'),
  option('reserved', '话不多'),
  option('principled', '讲规矩'),
  option('cheerful', '爽朗'),
  option('hardworking', '很能吃苦'),
  option('not_sure', '一时说不上来'),
];

const motherImpressionOptions = [
  option('gentle', '温柔'),
  option('patient', '有耐心'),
  option('capable', '能干'),
  option('strong', '要强'),
  option('caring', '疼人'),
  option('hardworking', '勤快'),
  option('careful', '细致'),
  option('cheerful', '爽朗'),
  option('strict', '也有严的时候'),
  option('not_sure', '一时说不上来'),
];

const elderImpressionOptions = [
  option('gentle', '温柔'),
  option('serious', '严肃'),
  option('kind', '和气'),
  option('capable', '能干'),
  option('wise', '有主意'),
  option('caring', '疼人'),
  option('reserved', '话不多'),
  option('principled', '讲规矩'),
  option('experienced', '见过世面'),
  option('not_sure', '一时说不上来'),
];

const otherRelativeImpressionOptions = [
  option('gentle', '温柔'),
  option('serious', '严肃'),
  option('capable', '能干'),
  option('close', '跟您很亲近'),
  option('influential', '对您影响大'),
  option('caring', '很照顾您'),
  option('reserved', '话不多'),
  option('principled', '讲规矩'),
  option('cheerful', '爽朗'),
  option('memorable', '让您一直记得'),
  option('not_sure', '一时说不上来'),
];

export const memoirQuestionnaire: MemoirQuestionnaire = {
  title: '通用回忆录动态采集题库',
  description: '18 个可独立成片段的主问题，适合像真人采访一样慢慢聊出一部回忆录。',
  version: 21,
  questions: [
    {
      id: 't1',
      title: '称呼和姓名',
      description: '先把您怎么称呼、名字背后的来历记清楚。',
      icon: '称',
      phase: 'opening',
      content: '一开始我想先确认一下，我接下来怎么称呼您，您会更自在一些？',
      hint: '出生年份只是帮助后面写回忆录时把年代和人生阶段放准；不想说也完全可以。',
      answerMode: 'single',
      required: true,
      branchDepthLimits: {
        full_name: 6,
        nickname: 5,
        later: 2,
      },
      options: [
        option(
          'full_name',
          '就叫我全名',
          seq(
            textNode('t1_full_name', '那我先把您的全名认真记下来。', {
              maxLength: 40,
              inputKind: 'short',
              placeholder: '请输入您的姓名。',
            }),
            singleNode('t1_name_from', '这个名字，当年是谁给您起的呢？', [
              option(
                'father',
                '父亲',
                seq(
                  singleNode('t1_father_reason_known', '您父亲后来跟您讲过，为什么给您起这个名字吗？', [
                    option('yes', '讲过', seq(
                      textNode('t1_father_reason_detail', '如果您愿意，父亲当年是怎么跟您说这个名字的？记得多少说多少，不说也没关系。', {
                        required: false,
                        canSkip: true,
                        placeholder: '可以留空。想起来一点，就写一点当时的说法。',
                      })
                    )),
                    option('no', '没讲过'),
                    option('not_sure', '记不清了'),
                  ]),
                  multiNode('t1_father_person_impression', '那我顺着父亲这一头再记一层。下面哪些印象，更接近您父亲？', fatherImpressionOptions, {
                    hint: '不用一次想全，先挑最贴近的几项就行。',
                  }),
                  multiNode('t1_father_more_family', '如果顺着往下聊，除了父亲，您还愿意再聊哪些亲人？', [
                    option('mother', '母亲', seq(
                      multiNode('t1_follow_mother_impression', '那顺着母亲这一头，下面哪些印象，更接近她？', motherImpressionOptions, {
                        hint: '先挑最贴近的几项就行。',
                      })
                    )),
                    option('grandfather', '爷爷', seq(
                      multiNode('t1_follow_grandfather_impression', '说到爷爷，下面哪些印象更接近他？', elderImpressionOptions, {
                        hint: '先挑最贴近的几项就行。',
                      })
                    )),
                    option('grandmother', '奶奶', seq(
                      multiNode('t1_follow_grandmother_impression', '说到奶奶，下面哪些印象更接近她？', elderImpressionOptions, {
                        hint: '先挑最贴近的几项就行。',
                      })
                    )),
                    option('maternal_grandfather', '外公', seq(
                      multiNode('t1_follow_maternal_grandfather_impression', '说到外公，下面哪些印象更接近他？', elderImpressionOptions, {
                        hint: '先挑最贴近的几项就行。',
                      })
                    )),
                    option('maternal_grandmother', '外婆/姥姥', seq(
                      multiNode('t1_follow_maternal_grandmother_impression', '说到外婆或姥姥，下面哪些印象更接近她？', elderImpressionOptions, {
                        hint: '先挑最贴近的几项就行。',
                      })
                    )),
                    option('other_relatives', '其他亲人', seq(
                      textNode('t1_follow_other_relatives_relation', '如果方便，您愿意说说这位其他亲人和您是什么关系吗？'),
                      multiNode('t1_follow_other_relatives_impression', '那顺着这位亲人往下说，下面哪些印象更接近他或她？', otherRelativeImpressionOptions, {
                        hint: '先挑最贴近的几项就行。',
                      })
                    )),
                    option('not_now', '这段先放一放'),
                  ], {
                    hint: '这些线索后面聊抚养您的人、家乡和早年经历时，都能顺着接回来。',
                  }),
                  textNode('t1_birth_year', '如果您愿意，也可以留一下出生年份。不说也完全没关系；愿意留的话，后面写回忆录时年代会更准。', {
                    maxLength: 50,
                    inputKind: 'short',
                    required: false,
                    canSkip: true,
                    placeholder: '可留空。比如：1958年，或者1958年农历六月。',
                  })
                )
              ),
              option(
                'mother',
                '母亲',
                seq(
                  singleNode('t1_mother_reason_known', '您母亲后来跟您讲过，为什么给您起这个名字吗？', [
                    option('yes', '讲过', seq(
                      textNode('t1_mother_reason_detail', '如果您愿意，母亲当年是怎么跟您说这个名字的？记得多少说多少，不说也没关系。', {
                        required: false,
                        canSkip: true,
                        placeholder: '可以留空。想起来一点，就写一点当时的说法。',
                      })
                    )),
                    option('no', '没讲过'),
                    option('not_sure', '记不清了'),
                  ]),
                  multiNode('t1_mother_person_impression', '那我顺着母亲这一头再记一层。下面哪些印象，更接近您母亲？', motherImpressionOptions, {
                    hint: '不用一次想全，先挑最贴近的几项就行。',
                  }),
                  multiNode('t1_mother_more_family', '那我们也顺着记一下。除了母亲，下面这些亲人里，您愿意接着聊哪些？', [
                    option('father', '父亲', seq(
                      multiNode('t1_follow_father_impression', '那顺着父亲这一头，下面哪些印象，更接近他？', fatherImpressionOptions, {
                        hint: '先挑最贴近的几项就行。',
                      })
                    )),
                    option('grandfather', '爷爷', seq(
                      multiNode('t1_follow_grandfather_impression', '说到爷爷，下面哪些印象更接近他？', elderImpressionOptions, {
                        hint: '先挑最贴近的几项就行。',
                      })
                    )),
                    option('grandmother', '奶奶', seq(
                      multiNode('t1_follow_grandmother_impression', '说到奶奶，下面哪些印象更接近她？', elderImpressionOptions, {
                        hint: '先挑最贴近的几项就行。',
                      })
                    )),
                    option('maternal_grandfather', '外公', seq(
                      multiNode('t1_follow_maternal_grandfather_impression', '说到外公，下面哪些印象更接近他？', elderImpressionOptions, {
                        hint: '先挑最贴近的几项就行。',
                      })
                    )),
                    option('maternal_grandmother', '外婆/姥姥', seq(
                      multiNode('t1_follow_maternal_grandmother_impression', '说到外婆或姥姥，下面哪些印象更接近她？', elderImpressionOptions, {
                        hint: '先挑最贴近的几项就行。',
                      })
                    )),
                    option('other_relatives', '其他亲人', seq(
                      textNode('t1_follow_other_relatives_relation', '如果方便，您愿意说说这位其他亲人和您是什么关系吗？'),
                      multiNode('t1_follow_other_relatives_impression', '那顺着这位亲人往下说，下面哪些印象更接近他或她？', otherRelativeImpressionOptions, {
                        hint: '先挑最贴近的几项就行。',
                      })
                    )),
                    option('not_now', '这段先放一放'),
                  ], {
                    hint: '这一步就算先选不展开，后面聊到抚养您的人、家乡和早年经历时，我也能顺着接回来。',
                  }),
                  textNode('t1_birth_year', '如果您愿意，也可以留一下出生年份。不说也完全没关系；愿意留的话，后面写回忆录时年代会更准。', {
                    maxLength: 50,
                    inputKind: 'short',
                    required: false,
                    canSkip: true,
                    placeholder: '可留空。比如：1958年，或者1958年农历六月。',
                  })
                )
              ),
              option(
                'elder',
                '家里长辈',
                seq(
                  singleNode('t1_elder_reason_known', '这位长辈后来跟您讲过，为什么给您起这个名字吗？', [
                    option('yes', '讲过', seq(
                      textNode('t1_elder_reason_detail', '如果您愿意，这位长辈当年是怎么跟您说这个名字的？记得多少说多少，不说也没关系。', {
                        required: false,
                        canSkip: true,
                        placeholder: '可以留空。想起来一点，就写一点当时的说法。',
                      })
                    )),
                    option('no', '没讲过'),
                    option('not_sure', '记不清了'),
                  ]),
                  singleNode('t1_elder_relation', '这位长辈和您更接近哪一种关系？', [
                    option('grandfather', '爷爷'),
                    option('grandmother', '奶奶'),
                    option('maternal_grandfather', '外公'),
                    option('maternal_grandmother', '外婆/姥姥'),
                    option('other_elder', '其他长辈'),
                  ]),
                  multiNode('t1_elder_person_impression', '那我再多问一句。下面哪些印象，更接近这位给您起名的长辈？', elderImpressionOptions, {
                    hint: '不用一次想全，先挑最贴近的几项就行。',
                  }),
                  multiNode('t1_elder_more_family', '那如果顺着往下记，您还愿意接着聊哪些亲人？', [
                    option('father', '父亲', seq(
                      multiNode('t1_follow_father_impression', '那顺着父亲这一头，下面哪些印象，更接近他？', fatherImpressionOptions, {
                        hint: '先挑最贴近的几项就行。',
                      })
                    )),
                    option('mother', '母亲', seq(
                      multiNode('t1_follow_mother_impression', '那顺着母亲这一头，下面哪些印象，更接近她？', motherImpressionOptions, {
                        hint: '先挑最贴近的几项就行。',
                      })
                    )),
                    option('grandparents', '祖辈其他人', seq(
                      multiNode('t1_follow_grandparents_impression', '那顺着祖辈其他人往下说，下面哪些印象更接近他们当中让您最有印象的那位？', elderImpressionOptions, {
                        hint: '先挑最贴近的几项就行。',
                      })
                    )),
                    option('other_relatives', '其他亲人', seq(
                      textNode('t1_follow_other_relatives_relation', '如果方便，您愿意说说这位其他亲人和您是什么关系吗？'),
                      multiNode('t1_follow_other_relatives_impression', '那顺着这位亲人往下说，下面哪些印象更接近他或她？', otherRelativeImpressionOptions, {
                        hint: '先挑最贴近的几项就行。',
                      })
                    )),
                    option('not_now', '这段先放一放'),
                  ], {
                    hint: '先把愿意展开的人记下来，后面聊抚养、家乡和成长经历时都能用上。',
                  }),
                  textNode('t1_birth_year', '如果您愿意，也可以留一下出生年份。不说也完全没关系；愿意留的话，后面写回忆录时年代会更准。', {
                    maxLength: 50,
                    inputKind: 'short',
                    required: false,
                    canSkip: true,
                    placeholder: '可留空。比如：1958年，或者1958年农历六月。',
                  })
                )
              ),
              option(
                'other',
                '另有其人',
                seq(
                  singleNode('t1_other_reason_known', '这个人后来跟您讲过，为什么给您起这个名字吗？', [
                    option('yes', '讲过', seq(
                      textNode('t1_other_reason_detail', '如果您愿意，这个人当年是怎么跟您说这个名字的？记得多少说多少，不说也没关系。', {
                        required: false,
                        canSkip: true,
                        placeholder: '可以留空。想起来一点，就写一点当时的说法。',
                      })
                    )),
                    option('no', '没讲过'),
                    option('not_sure', '记不清了'),
                  ]),
                  textNode('t1_other_relation', '如果方便，您愿意先告诉我，这个人和您是什么关系吗？'),
                  multiNode('t1_other_person_impression', '那我再顺着这位问一句。下面哪些印象，更接近这个人？', otherRelativeImpressionOptions, {
                    hint: '不用一次想全，先挑最贴近的几项就行。',
                  }),
                  multiNode('t1_other_more_family', '顺着这条线往下记的话，您还愿意再聊哪些亲人？', [
                    option('father', '父亲', seq(
                      multiNode('t1_follow_father_impression', '那顺着父亲这一头，下面哪些印象，更接近他？', fatherImpressionOptions, {
                        hint: '先挑最贴近的几项就行。',
                      })
                    )),
                    option('mother', '母亲', seq(
                      multiNode('t1_follow_mother_impression', '那顺着母亲这一头，下面哪些印象，更接近她？', motherImpressionOptions, {
                        hint: '先挑最贴近的几项就行。',
                      })
                    )),
                    option('grandparents', '祖辈', seq(
                      multiNode('t1_follow_grandparents_impression', '说到祖辈，下面哪些印象更接近那位您最有印象的人？', elderImpressionOptions, {
                        hint: '先挑最贴近的几项就行。',
                      })
                    )),
                    option('other_relatives', '其他亲人', seq(
                      textNode('t1_follow_other_relatives_relation', '如果方便，您愿意说说这位其他亲人和您是什么关系吗？'),
                      multiNode('t1_follow_other_relatives_impression', '那顺着这位亲人往下说，下面哪些印象更接近他或她？', otherRelativeImpressionOptions, {
                        hint: '先挑最贴近的几项就行。',
                      })
                    )),
                    option('not_now', '这段先放一放'),
                  ], {
                    hint: '这里先记一个方向，后面聊抚养您的人和早年经历时都能接回来。',
                  }),
                  textNode('t1_birth_year', '如果您愿意，也可以留一下出生年份。不说也完全没关系；愿意留的话，后面写回忆录时年代会更准。', {
                    maxLength: 50,
                    inputKind: 'short',
                    required: false,
                    canSkip: true,
                    placeholder: '可留空。比如：1958年，或者1958年农历六月。',
                  })
                )
              ),
            ])
          )
        ),
        option(
          'nickname',
          '大家平时更常这么叫我',
          seq(
            textNode('t1_common_name', '那我先记下这个您更习惯的称呼。', {
              maxLength: 40,
              inputKind: 'short',
              placeholder: '比如：大家平时怎么叫您。',
            }),
            singleNode('t1_common_name_source', '通常是谁这么叫您更多一些？', [
              option(
                'family',
                '家里人',
                seq(
                  textNode('t1_family_calling_scene', '家里人一般是在什么场合、什么气氛里这样叫您？'),
                  multiNode('t1_family_more_relatives', '如果顺着这个称呼往下聊，您还愿意提到哪些亲人？', [
                    option('father', '父亲', seq(
                      multiNode('t1_family_father_impression', '顺着这个称呼说到父亲，下面哪些印象更接近他？', fatherImpressionOptions, {
                        hint: '先挑最贴近的几项就行。',
                      })
                    )),
                    option('mother', '母亲', seq(
                      multiNode('t1_family_mother_impression', '顺着这个称呼说到母亲，下面哪些印象更接近她？', motherImpressionOptions, {
                        hint: '先挑最贴近的几项就行。',
                      })
                    )),
                    option('grandparents', '祖辈', seq(
                      multiNode('t1_family_grandparents_impression', '顺着这个称呼说到祖辈，下面哪些印象更接近那位您最有印象的人？', elderImpressionOptions, {
                        hint: '先挑最贴近的几项就行。',
                      })
                    )),
                    option('other_relatives', '其他亲人', seq(
                      textNode('t1_family_other_relatives_relation', '如果方便，您愿意说说这位亲人和您是什么关系吗？'),
                      multiNode('t1_family_other_relatives_impression', '顺着这个称呼说到这位亲人，下面哪些印象更接近他或她？', otherRelativeImpressionOptions, {
                        hint: '先挑最贴近的几项就行。',
                      })
                    )),
                    option('not_now', '这段先放一放'),
                  ], {
                    hint: '这些线索后面聊抚养您的人、家乡和成长环境时，都可以接着用。',
                  })
                )
              ),
              option(
                'friends',
                '朋友熟人',
                seq(
                  textNode('t1_friends_calling_people', '最早把这个称呼叫开的朋友或熟人，在您印象里是什么样的人？'),
                  multiNode('t1_friends_relation_type', '他们更接近您人生里的哪一头？', [
                    option('childhood', '儿时伙伴', seq(
                      multiNode('t1_friends_childhood_impression', '顺着儿时伙伴这头往下想，下面哪些印象更接近他们当中让您最有印象的人？', otherRelativeImpressionOptions, {
                        hint: '先挑最贴近的几项就行。',
                      })
                    )),
                    option('classmates', '同学', seq(
                      multiNode('t1_friends_classmates_impression', '顺着同学这头往下想，下面哪些印象更接近那位最先这么叫您的人？', otherRelativeImpressionOptions, {
                        hint: '先挑最贴近的几项就行。',
                      })
                    )),
                    option('neighbors', '邻里乡亲', seq(
                      multiNode('t1_friends_neighbors_impression', '顺着邻里乡亲这头往下想，下面哪些印象更接近那位最先这么叫您的人？', otherRelativeImpressionOptions, {
                        hint: '先挑最贴近的几项就行。',
                      })
                    )),
                    option('craft_peers', '同行熟人', seq(
                      multiNode('t1_friends_craft_peers_impression', '顺着同行熟人这头往下想，下面哪些印象更接近那位最先这么叫您的人？', otherRelativeImpressionOptions, {
                        hint: '先挑最贴近的几项就行。',
                      })
                    )),
                    option('other', '别的缘分', seq(
                      textNode('t1_friends_other_relation', '如果方便，您愿意说说这类人和您大概是什么缘分吗？'),
                      multiNode('t1_friends_other_impression', '那顺着这段缘分往下想，下面哪些印象更接近那位最先这么叫您的人？', otherRelativeImpressionOptions, {
                        hint: '先挑最贴近的几项就行。',
                      })
                    )),
                    option('not_now', '这段先放一放'),
                  ], {
                    hint: '先定一个方向就行，后面聊家乡、求学和入行经历时都能联动。',
                  })
                )
              ),
              option(
                'work',
                '工作上认识的人',
                seq(
                  textNode('t1_work_calling_people', '工作上这么叫您的人，最早大多是在什么环境里认识您的？'),
                  multiNode('t1_work_relation_type', '如果顺着往下聊，您更愿意接着聊哪类人？', [
                    option('master', '师傅前辈', seq(
                      multiNode('t1_work_master_impression', '顺着师傅前辈这头往下记，下面哪些印象更接近那位最先这么叫您的人？', elderImpressionOptions, {
                        hint: '先挑最贴近的几项就行。',
                      })
                    )),
                    option('colleague', '同事搭档', seq(
                      multiNode('t1_work_colleague_impression', '顺着同事搭档这头往下记，下面哪些印象更接近那位最先这么叫您的人？', otherRelativeImpressionOptions, {
                        hint: '先挑最贴近的几项就行。',
                      })
                    )),
                    option('leader', '领导老板', seq(
                      multiNode('t1_work_leader_impression', '顺着领导老板这头往下记，下面哪些印象更接近那位最先这么叫您的人？', otherRelativeImpressionOptions, {
                        hint: '先挑最贴近的几项就行。',
                      })
                    )),
                    option('client', '主顾客户', seq(
                      multiNode('t1_work_client_impression', '顺着主顾客户这头往下记，下面哪些印象更接近那位最先这么叫您的人？', otherRelativeImpressionOptions, {
                        hint: '先挑最贴近的几项就行。',
                      })
                    )),
                    option('apprentice', '徒弟学生', seq(
                      multiNode('t1_work_apprentice_impression', '顺着徒弟学生这头往下记，下面哪些印象更接近那位最先这么叫您的人？', otherRelativeImpressionOptions, {
                        hint: '先挑最贴近的几项就行。',
                      })
                    )),
                    option('not_now', '这段先放一放'),
                  ], {
                    hint: '这些线索后面聊职业起点、转折和代表作时，都可以顺着接回来。',
                  })
                )
              ),
              option(
                'mixed',
                '都这么叫',
                seq(
                  textNode('t1_mixed_calling_reason', '这个称呼能被这么多人叫开，您觉得最主要是因为什么？'),
                  multiNode('t1_mixed_people_type', '如果顺着这个称呼往下说，您更愿意先从哪一头的人讲起？', [
                    option('family', '家里人', seq(
                      multiNode('t1_mixed_family_impression', '那如果先从家里人说起，下面哪些印象更接近那位最先这么叫您的人？', otherRelativeImpressionOptions, {
                        hint: '先挑最贴近的几项就行。',
                      })
                    )),
                    option('friends', '朋友熟人', seq(
                      multiNode('t1_mixed_friends_impression', '那如果先从朋友熟人说起，下面哪些印象更接近那位最先这么叫您的人？', otherRelativeImpressionOptions, {
                        hint: '先挑最贴近的几项就行。',
                      })
                    )),
                    option('work', '工作上的人', seq(
                      multiNode('t1_mixed_work_impression', '那如果先从工作上的人说起，下面哪些印象更接近那位最先这么叫您的人？', otherRelativeImpressionOptions, {
                        hint: '先挑最贴近的几项就行。',
                      })
                    )),
                    option('hometown', '老家那边的人', seq(
                      multiNode('t1_mixed_hometown_impression', '那如果先从老家那边的人说起，下面哪些印象更接近那位最先这么叫您的人？', otherRelativeImpressionOptions, {
                        hint: '先挑最贴近的几项就行。',
                      })
                    )),
                    option('not_now', '这段先放一放'),
                  ], {
                    hint: '先定一个起点就够了，后面我们还可以再回来慢慢补。',
                  })
                )
              ),
            ]),
            textNode('t1_common_name_story', '这个称呼，是怎么慢慢叫开的？'),
            textNode('t1_birth_year', '如果您愿意，也可以留一下出生年份。不说也完全没关系；愿意留的话，后面写回忆录时年代会更准。', {
              maxLength: 50,
              inputKind: 'short',
              required: false,
              canSkip: true,
              placeholder: '可留空。比如：1958年，或者1958年农历六月。',
            })
          )
        ),
        option(
          'later',
          '这个我们待会儿再说',
          seq(
            textNode('t1_birth_year', '好，称呼这段我们先放一放。出生年份如果您愿意可以留一下；不说也没关系，只是后面写年代会更准。', {
              maxLength: 50,
              inputKind: 'short',
              required: false,
              canSkip: true,
              placeholder: '可留空。比如：1958年，或者1958年农历六月。',
            }),
            singleNode('t1_later_entry', '等会儿我们把称呼接回来时，您更愿意先从哪一头说起？', [
              option('name_origin', '先从名字是谁起的开始', seq(
                singleNode('t1_later_name_origin_entry', '那我们回头接称呼时，您更愿意先从哪位起名的人说起？', [
                  option('father', '父亲'),
                  option('mother', '母亲'),
                  option('elder', '家里长辈'),
                  option('other', '另有其人'),
                ])
              )),
              option('daily_calling', '先从大家平时怎么叫我开始', seq(
                singleNode('t1_later_daily_calling_entry', '那我们回头接称呼时，您更愿意先从哪一头的人说起？', [
                  option('family', '家里人'),
                  option('friends', '朋友熟人'),
                  option('work', '工作上的人'),
                  option('mixed', '都这么叫'),
                ])
              )),
              option('not_sure', '到时候再看'),
            ])
          )
        ),
      ],
    },
    {
      id: 't2',
      title: '出生和家乡',
      description: '把出生地、成长地和家乡印象慢慢铺开。',
      icon: '乡',
      phase: 'opening',
      content: '说到您的来处，下面哪一种更接近您的情况？',
      hint: '原生照顾者的信息，也会从这题开始慢慢带出来。',
      answerMode: 'single',
      required: true,
      branchDepthLimits: {
        same_place: 5,
        different_place: 6,
        moved_often: 4,
      },
      options: [
        option(
          'same_place',
          '出生地和家乡差不多是同一个地方',
          seq(
            textNode('t2_same_place_name', '那您愿意先告诉我，这个地方怎么称呼最合适吗？'),
            multiNode('t2_same_place_memory', '一提起那里，您脑子里最先浮现的是哪些东西？', [
              option('river', '河流水边'),
              option('fields', '田地庄稼'),
              option('street', '街坊邻里'),
              option('craft', '手艺买卖'),
              option('other', '别的画面'),
            ]),
            singleNode('t2_same_place_caregiver', '那时候，主要是谁抚养您、照顾您更多一些？', [
              option('parents', '父母'),
              option('grandparents', '祖辈'),
              option('relatives', '亲戚'),
              option('mixed', '几个人一起带'),
            ]),
            textNode('t2_same_place_caregiver_memory', '那个人给您留下最深的感觉，是什么样的？')
          )
        ),
        option(
          'different_place',
          '出生地和真正长大的地方不是同一个地方',
          seq(
            textNode('t2_birth_place', '那我先记出生地，您是出生在哪儿？'),
            textNode('t2_grow_place', '后来真正把您养大、让您有家乡感觉的地方，又是哪里？'),
            singleNode('t2_different_caregiver', '在那个真正长大的地方，主要是谁把您带大的？', [
              option('parents', '父母'),
              option('grandparents', '祖辈'),
              option('relatives', '亲戚'),
              option('others', '其他人'),
            ]),
            textNode('t2_different_caregiver_story', '您愿意说说，那个人当时是怎么照顾您的？'),
            singleNode('t2_where_feels_home', '如果今天回头看，您心里更把哪里当作家乡？', [
              option('birth_place', '出生地'),
              option('grow_place', '长大的地方'),
              option('both', '两个地方都算'),
            ])
          )
        ),
        option(
          'moved_often',
          '小时候搬过很多次，说不太清一个固定家乡',
          seq(
            textNode('t2_moved_often_places', '那您小时候大概搬过哪些地方？'),
            singleNode('t2_moved_often_longest', '如果非要挑一个待得最久的地方，更接近哪种？', [
              option('rural', '农村'),
              option('county', '县城'),
              option('city', '城市'),
              option('mixed', '一直在变'),
            ]),
            singleNode('t2_moved_often_caregiver', '那段最漂动的时候，谁照顾您最多？', [
              option('parents', '父母'),
              option('grandparents', '祖辈'),
              option('siblings', '兄姐'),
              option('mixed', '很多人轮着照看'),
            ])
          )
        ),
      ],
    },
    {
      id: 't3',
      title: '回乡和定居变化',
      description: '从家乡接到后来住哪里、回去过没有。',
      icon: '归',
      phase: 'opening',
      content: '这些年，您和家乡的关系，更接近下面哪一种？',
      answerMode: 'single',
      required: true,
      branchDepthLimits: {
        left_and_returned: 5,
        always_local: 4,
        settled_elsewhere: 5,
      },
      options: [
        option(
          'left_and_returned',
          '离开过家乡，后来又回去过',
          seq(
            textNode('t3_return_last_time', '您最近一次回家乡，大概是什么时候？'),
            singleNode('t3_return_feeling', '那次回去，最强烈的是哪一种感觉？', [
              option('familiar', '还是熟悉'),
              option('changed', '变化太大'),
              option('mixed', '又熟又生'),
            ]),
            textNode('t3_return_scene', '有没有一个场景，让您一下子觉得“我是真回来了”？'),
            textNode('t3_return_now_place', '现在想起来，您觉得自己更像是“出去的人”，还是“始终属于那里的人”？')
          )
        ),
        option(
          'always_local',
          '基本一直都在本地生活',
          seq(
            textNode('t3_local_change', '那这些年，您身边这个地方变化最大的是哪一件事？'),
            singleNode('t3_local_role', '在这些变化里，您更像哪一种人？', [
              option('witness', '看着变化的人'),
              option('participant', '亲自参与其中的人'),
              option('endurer', '被变化推着走的人'),
            ]),
            textNode('t3_local_now', '如果今天有人第一次来这里，您最想先让他看到什么？')
          )
        ),
        option(
          'settled_elsewhere',
          '后来长期在外地定居了',
          seq(
            textNode('t3_settled_elsewhere_place', '您后来主要是在哪儿安顿下来的？'),
            singleNode('t3_settled_elsewhere_reason', '当年决定留下来，更接近哪种原因？', [
              option('work', '工作或谋生'),
              option('family', '成家或家庭安排'),
              option('chance', '机缘巧合'),
              option('mixed', '几件事碰在一起'),
            ]),
            textNode('t3_settled_elsewhere_home', '现在回头看，您心里“家”的位置，是怎么慢慢变的？'),
            textNode('t3_settled_elsewhere_return', '家乡对您来说，现在更像一个地方、一段日子，还是一群人？')
          )
        ),
      ],
    },
    {
      id: 't4',
      title: '现在住哪里、在做些什么',
      description: '把现在的生活状态、日常节奏和角色立起来。',
      icon: '今',
      phase: 'opening',
      content: '如果从您现在的日子说起，下面哪一种更接近您当下的状态？',
      answerMode: 'single',
      required: true,
      branchDepthLimits: {
        retired: 6,
        still_working: 6,
        family_care: 5,
        social_learning: 5,
        mixed: 6,
      },
      options: [
        option(
          'retired',
          '已经退休了，现在主要过自己的日子',
          seq(
            textNode('t4_retired_place', '您现在主要住在哪里？'),
            multiNode('t4_retired_daily', '您平时一天，通常会被哪些事情填满？', [
              option('exercise', '锻炼走动'),
              option('friends', '和老朋友来往'),
              option('hobbies', '自己的爱好'),
              option('family', '照顾家里'),
              option('quiet', '安安静静过日子'),
            ]),
            textNode('t4_retired_morning', '如果从一天开始说，您早上通常怎么开始？'),
            singleNode('t4_retired_identity', '退休以后，您觉得自己更像哪一种人？', [
              option('resting', '终于能歇一歇的人'),
              option('still_useful', '还想继续发挥点作用的人'),
              option('new_stage', '在过另一段新日子的人'),
            ]),
            textNode('t4_retired_meaning', '这样的日子，最让您觉得踏实的是什么？')
          )
        ),
        option(
          'still_working',
          '现在还在工作，或者还在继续赚钱做事',
          seq(
            textNode('t4_working_place', '您现在主要在哪里做这些事？'),
            singleNode('t4_working_mode', '更接近下面哪种状态？', [
              option('regular', '比较固定地做'),
              option('flexible', '看情况接着做'),
              option('self_run', '自己安排、自己张罗'),
            ]),
            textNode('t4_working_content', '您现在手上常做的，主要是哪些事？'),
            textNode('t4_working_reason', '到了现在还继续做，最重要的原因是什么？'),
            singleNode('t4_working_feeling', '现在做这些事，和年轻时候最大的不同是什么？', [
              option('body', '体力不同了'),
              option('mind', '心态不同了'),
              option('market', '环境不同了'),
              option('mixed', '很多都不同了'),
            ])
          )
        ),
        option(
          'family_care',
          '现在更多是在照顾家庭、带孩子、帮衬家里',
          seq(
            textNode('t4_family_care_who', '您现在主要是在照顾谁、帮衬哪一头？'),
            singleNode('t4_family_care_day', '这件事在您一天里，占的分量更接近哪种？', [
              option('most', '大部分时间'),
              option('half', '一半左右'),
              option('occasional', '看情况帮忙'),
            ]),
            textNode('t4_family_care_feeling', '您自己怎么看待现在这个角色？'),
            textNode('t4_family_care_change', '和以前相比，这样的日子最不一样的地方是什么？')
          )
        ),
        option(
          'social_learning',
          '现在更多参加社会活动、学习、旅游或做志愿服务',
          seq(
            textNode('t4_social_learning_content', '您现在最常参加、最乐意做的是哪些事？'),
            singleNode('t4_social_learning_start', '您是怎么慢慢走进这类生活的？', [
              option('self', '自己愿意去试'),
              option('friends', '朋友带着去'),
              option('family', '家里人鼓励'),
              option('retired', '退休后自然就开始了'),
            ]),
            textNode('t4_social_learning_best', '这里面哪一件事，最让您觉得自己还在往前走？'),
            textNode('t4_social_learning_identity', '现在的您，会怎么向别人介绍自己这段日子？')
          )
        ),
        option(
          'mixed',
          '都沾一点，很难只用一种说法概括',
          seq(
            multiNode('t4_mixed_parts', '如果拆开看，您现在的日子主要由哪几块组成？', [
              option('work', '做事/赚钱'),
              option('family', '顾家/带孩子'),
              option('social', '活动/学习'),
              option('rest', '休息养生'),
            ]),
            textNode('t4_mixed_center', '如果非要说一个“最占心思的”，现在更偏哪一块？'),
            textNode('t4_mixed_day', '您愿意按一天的顺序，给我讲讲现在的节奏吗？'),
            textNode('t4_mixed_identity', '这样的日子里，您觉得现在的自己最像什么样的人？'),
            textNode('t4_mixed_meaning', '这段日子最让您觉得“这就是我现在的生活”的地方，是什么？')
          )
        ),
      ],
    },
    {
      id: 't5',
      title: '谁影响了您后来的人生方向',
      description: '顺着前面出现过的人，把人生方向的来源接出来。',
      icon: '引',
      phase: 'opening',
      content: '您前面提到过一些重要的人。往后看，哪一种影响对您后来的人生方向更大？',
      hint: '采访时可以结合前文回指，系统也会把这里作为后面主线的入口。',
      answerMode: 'single',
      required: true,
      branchDepthLimits: {
        family: 6,
        teacher: 5,
        friend: 5,
        many_factors: 5,
      },
      options: [
        option(
          'family',
          '主要还是家里人影响更大',
          seq(
            singleNode('t5_family_changed', '如果回头看，这种影响是真把您的人生方向改过去了吗？', [
              option('yes', '是，改过去了'),
              option('partly', '有影响，但不是全部'),
              option('hard', '也很难说全怪在一个人身上'),
            ]),
            singleNode('t5_family_change_area', '更接近改变了您的哪一方面？', [
              option('career', '后来做什么'),
              option('where', '后来去了哪里'),
              option('skill', '后来跟谁学本事'),
              option('character', '后来怎么做人做事'),
            ]),
            textNode('t5_family_specific', '您愿意挑一个最能说明这层影响的细节，讲给我听听吗？'),
            textNode('t5_family_judgement', '现在回头看，您会怎么评价那一步对您后来的分量？')
          )
        ),
        option(
          'teacher',
          '老师、同学或前辈影响更大',
          seq(
            singleNode('t5_teacher_changed', '这种影响，后来是真的把您的路带偏向了某个方向吗？', [
              option('yes', '是的'),
              option('partly', '算是推了一把'),
              option('not_all', '只是其中一部分'),
            ]),
            singleNode('t5_teacher_change_area', '更接近带动了您哪一方面？', [
              option('study', '读书学习'),
              option('work', '工作选择'),
              option('vision', '眼界和想法'),
              option('skill', '本事和门路'),
            ]),
            textNode('t5_teacher_specific', '当时有没有一句话、一件事，让您到今天还记得？'),
            textNode('t5_teacher_judgement', '您现在回头想，会怎么说那个人对您的影响？')
          )
        ),
        option(
          'friend',
          '朋友、熟人、伴侣或后来遇见的人影响更大',
          seq(
            singleNode('t5_friend_changed', '他们对您的影响，是把路真正带向了另一个方向吗？', [
              option('yes', '是'),
              option('partly', '算是推着走了一段'),
              option('mixed', '和别的事情缠在一起'),
            ]),
            singleNode('t5_friend_change_area', '更像改变了您的哪一块？', [
              option('job', '怎么谋生'),
              option('city', '去哪里发展'),
              option('family', '成家过日子'),
              option('mind', '看事情的方式'),
            ]),
            textNode('t5_friend_specific', '如果只讲一个最典型的时刻，您会讲哪一个？'),
            textNode('t5_friend_judgement', '现在回看，那段影响更像帮助、推动，还是命里碰上的一个岔口？')
          )
        ),
        option(
          'many_factors',
          '不是某一个人，是很多事推着我走到今天',
          seq(
            multiNode('t5_many_parts', '如果要拆开看，哪几种力量更大一些？', [
              option('family', '家里安排'),
              option('era', '时代变化'),
              option('chance', '机缘巧合'),
              option('self', '自己硬做选择'),
            ]),
            textNode('t5_many_key', '如果非要挑一个阶段，哪一阵子最明显地把您往今天推过来？'),
            textNode('t5_many_judgement', '现在回头看，您会怎么形容那一路“被推着走”的感觉？')
          )
        ),
      ],
    },
    {
      id: 't6',
      title: '第一次真正开始走这条路',
      description: '从影响过渡到真正开始做、开始谋生、开始入行。',
      icon: '起',
      phase: 'journey',
      content: '如果说您后来真开始走上一条自己的路，最接近下面哪一种起点？',
      answerMode: 'single',
      required: true,
      branchDepthLimits: {
        career_start: 6,
        business_start: 5,
        craft_start: 6,
        pushed_start: 5,
      },
      options: [
        option(
          'career_start',
          '是从工作、职业慢慢站住脚开始的',
          seq(
            textNode('t6_career_first', '您第一次真正开始做那份工作，大概是什么时候？'),
            singleNode('t6_career_way', '那个起点更接近哪种？', [
              option('assigned', '分配或安排'),
              option('introduced', '有人介绍带进去'),
              option('self_find', '自己找来的'),
              option('mixed', '几条路凑在一起'),
            ]),
            textNode('t6_career_scene', '您还记得刚开始那阵子最具体的样子吗？'),
            textNode('t6_career_hard', '一开始最难适应的，是哪一块？'),
            textNode('t6_career_hold', '后来是什么让您没有轻易放下？')
          )
        ),
        option(
          'business_start',
          '是从做买卖、务农、谋生路子开始的',
          seq(
            textNode('t6_business_first', '那您第一次真正靠这条路谋生活，是在什么情形下开始的？'),
            singleNode('t6_business_need', '当时更接近哪一种处境？', [
              option('feed_family', '先顾家吃饭'),
              option('learn_skill', '一边学一边做'),
              option('follow_family', '跟着家里一起做'),
              option('chance', '碰巧赶上了'),
            ]),
            textNode('t6_business_scene', '那时候一天最核心的事情，通常是什么？'),
            textNode('t6_business_stick', '后来您是怎么把这条路慢慢走稳的？')
          )
        ),
        option(
          'craft_start',
          '是从学手艺、拜师、入行开始的',
          seq(
            textNode('t6_craft_first', '您第一次真正开始碰这门手艺，是在什么年纪、什么场景下？'),
            singleNode('t6_craft_entry', '更接近哪一种入门方式？', [
              option('family', '家里带着入门'),
              option('master', '拜师学艺'),
              option('self', '自己摸索上手'),
              option('school', '在学校或班上系统学'),
            ]),
            textNode('t6_craft_first_job', '您最早被交到手上的，是哪一件最基本的活？'),
            textNode('t6_craft_hard', '刚入门时，哪一关最磨人？'),
            textNode('t6_craft_hold', '后来是什么让您愿意继续把它做下去？')
          )
        ),
        option(
          'pushed_start',
          '说不上主动，是家里安排或形势逼着走上去的',
          seq(
            textNode('t6_pushed_when', '那您觉得，最早是在哪个节点，自己被推上这条路的？'),
            singleNode('t6_pushed_reason', '更像是哪一种力量在推？', [
              option('family', '家里安排'),
              option('economy', '日子要紧'),
              option('era', '外面形势变化'),
              option('mixed', '几件事一起压过来'),
            ]),
            textNode('t6_pushed_feeling', '那时候您心里更像是认命、试试，还是另有打算？'),
            textNode('t6_pushed_turn', '后来哪一步让您从“被推着走”慢慢变成“自己走下去”？')
          )
        ),
      ],
    },
    {
      id: 't7',
      title: '那时候主要靠什么把日子立住',
      description: '问的是怎么站住，不是单纯问收入。',
      icon: '立',
      phase: 'journey',
      content: '在那段刚走上路的日子里，您主要靠什么把日子立住？',
      answerMode: 'single',
      required: true,
      branchDepthLimits: {
        skill_work: 5,
        family_support: 5,
        business_side_job: 5,
        patchwork: 4,
      },
      options: [
        option(
          'skill_work',
          '主要还是靠手艺、工作或一份固定活',
          seq(
            textNode('t7_skill_steady', '那时候最能让您心里有底的，是哪一份本事或哪一项活？'),
            singleNode('t7_skill_way', '它更像是稳定的，还是一阵紧一阵松？', [
              option('stable', '比较稳定'),
              option('seasonal', '忙闲不一样'),
              option('uncertain', '并不太稳'),
            ]),
            textNode('t7_skill_best', '您觉得自己真正把它做顺手，是在什么时候？'),
            textNode('t7_skill_hold', '后来哪一点最说明，您是真的靠它把日子撑起来了？')
          )
        ),
        option(
          'family_support',
          '更多还是一家人一起扛着过来的',
          seq(
            textNode('t7_family_who', '那时候家里主要是谁和您一起把日子撑起来的？'),
            singleNode('t7_family_division', '您自己当时更像负责哪一头？', [
              option('earn', '外头挣钱做事'),
              option('home', '顾家里里外外'),
              option('both', '两头一起顶着'),
            ]),
            textNode('t7_family_hardest', '一家人一起扛的时候，最难熬的是哪一阵？'),
            textNode('t7_family_pride', '现在回头看，哪一点最让您觉得一家人真是不容易？')
          )
        ),
        option(
          'business_side_job',
          '靠做买卖、副业、兼差，东一笔西一笔慢慢撑起来',
          seq(
            textNode('t7_side_job_kind', '那时候您大概做过哪些能换来日子的门路？'),
            singleNode('t7_side_job_main', '如果非要挑一个最关键的，哪一块最顶用？', [
              option('trade', '买卖'),
              option('labor', '临时工力气活'),
              option('craft', '手艺零活'),
              option('mixed', '没有哪一个最关键'),
            ]),
            textNode('t7_side_job_day', '那时候的日子，通常是怎么一天天拼起来的？'),
            textNode('t7_side_job_feeling', '您现在回想，那段拼出来的生活，最让您记得的是什么？')
          )
        ),
        option(
          'patchwork',
          '东一段西一段，说不上靠哪一样',
          seq(
            textNode('t7_patchwork_mix', '那时候如果用几件事来形容，主要是哪几块在一起撑着您？'),
            textNode('t7_patchwork_key', '虽然东一段西一段，但有没有某一阵子特别关键？'),
            textNode('t7_patchwork_judgement', '现在回头看，您会怎么形容那段“先把日子过下去”的劲头？')
          )
        ),
      ],
    },
    {
      id: 't8',
      title: '这条路上最难的一关',
      description: '这题重要，但默认克制，不硬追。',
      icon: '难',
      phase: 'journey',
      content: '如果只挑一关来讲，这条路上最难熬、最难过的一关，更接近哪一种？',
      answerMode: 'single',
      required: true,
      branchDepthLimits: {
        skill: 5,
        money: 4,
        family: 4,
        health: 3,
        defer: 1,
      },
      options: [
        option(
          'skill',
          '能力、技术、本事上的难关',
          seq(
            textNode('t8_skill_hard', '那一关，最卡住您的是哪一手、哪一步？'),
            textNode('t8_skill_try', '您当时是怎么一点点去啃它的？'),
            textNode('t8_skill_help', '那时候有人帮过您、点过您，还是主要靠自己熬过去？'),
            textNode('t8_skill_after', '跨过去以后，您觉得自己最不一样的是哪一点？')
          )
        ),
        option(
          'money',
          '经济压力、手头紧、日子难撑',
          seq(
            textNode('t8_money_hard', '您愿意挑一个最紧的时候，跟我说说那阵子是怎么过的吗？'),
            singleNode('t8_money_support', '那时候更靠哪一种力量顶过去？', [
              option('self', '自己硬撑'),
              option('family', '家里人一起扛'),
              option('friends', '有人帮了一把'),
              option('mixed', '很多力量都凑在一起'),
            ]),
            textNode('t8_money_after', '后来您是从什么时候开始觉得，最紧的那口气慢慢过去了？')
          )
        ),
        option(
          'family',
          '家庭变故、家里那头的难',
          seq(
            textNode('t8_family_hard', '如果您愿意说，家里那一关主要难在什么地方？'),
            singleNode('t8_family_talk', '这件事您现在更接近哪种状态？', [
              option('can_talk', '现在可以平静说一说'),
              option('still_heavy', '说起来心里还是重'),
              option('brief', '只能点到为止'),
            ]),
            textNode('t8_family_after', '那一关过去以后，您觉得自己哪一点被改变了？')
          )
        ),
        option(
          'health',
          '身体健康上的难关',
          seq(
            textNode('t8_health_hard', '如果只简单记一笔，您觉得那一关最影响您的是什么？'),
            textNode('t8_health_after', '后来它对您做事、过日子的方式，有没有留下什么变化？')
          )
        ),
        option(
          'defer',
          '这个我不想细说',
          seq(textNode('t8_defer_close', '好，这一关我们先不往里问。为了后面写的时候不漏掉分量，您愿意只留一句“这里先略过”或一个很轻的提示吗？', {
            required: false,
            maxLength: 100,
            inputKind: 'short',
            placeholder: '可以留空。比如：这段先不写细，或以后再说。',
          }))
        ),
      ],
    },
    {
      id: 't9',
      title: '关键时候谁帮过您，或者拦过您',
      description: '贵人、阻力、没人帮，全都能落到片段上。',
      icon: '人',
      phase: 'journey',
      content: '回头看，在关键时候，哪一种人对您影响最深？',
      answerMode: 'single',
      required: true,
      branchDepthLimits: {
        helper: 5,
        blocker: 4,
        self_only: 4,
        many_people: 5,
      },
      options: [
        option(
          'helper',
          '有人真帮过我一把',
          seq(
            textNode('t9_helper_who', '那个人，您想先怎么称呼他或她？'),
            textNode('t9_helper_what', '他当时具体帮您的，是哪一件事？'),
            textNode('t9_helper_before_after', '如果没有那一下，您觉得后来的路会差很多吗？'),
            textNode('t9_helper_now', '现在再想起这个人，您最想说的是哪一句？')
          )
        ),
        option(
          'blocker',
          '也有人拦过我、反对过我',
          seq(
            textNode('t9_blocker_who', '那个人更接近哪种身份？'),
            singleNode('t9_blocker_effect', '后来回头看，这种阻力更像哪一种？', [
              option('test', '是考验'),
              option('delay', '是拖慢了我'),
              option('redirect', '反倒把我逼到了另一条路上'),
            ]),
            textNode('t9_blocker_after', '现在您怎么看当初那份反对或阻拦？')
          )
        ),
        option(
          'self_only',
          '说到底还是没人帮，全靠自己扛',
          seq(
            textNode('t9_self_only_when', '如果只说一阵子，哪一段最像“全靠自己扛”？'),
            textNode('t9_self_only_way', '那时候您主要靠什么让自己不倒下去？'),
            textNode('t9_self_only_now', '现在回看，您觉得那份硬扛留下了什么东西？')
          )
        ),
        option(
          'many_people',
          '很多人都影响过我，很难只挑一个',
          seq(
            multiNode('t9_many_people_type', '如果拆开看，哪些人最常出现在那些关键节点里？', [
              option('family', '家里人'),
              option('teachers', '老师前辈'),
              option('friends', '朋友同事'),
              option('partner', '伴侣'),
            ]),
            textNode('t9_many_people_key', '如果非要挑一个阶段，哪一阶段最能看出这些人一起在影响您？'),
            textNode('t9_many_people_judgement', '现在回看，您更觉得自己是被人扶着走过来，还是被人推着长出来？')
          )
        ),
      ],
    },
    {
      id: 't10',
      title: '哪一步把您带到了另一个阶段',
      description: '中段最强转折题之一，默认允许到六层。',
      icon: '转',
      phase: 'journey',
      content: '如果说人生有一步把您带进了另一个阶段，更接近下面哪一种？',
      answerMode: 'single',
      required: true,
      branchDepthLimits: {
        move: 5,
        career_change: 6,
        marriage: 4,
        era_change: 5,
      },
      options: [
        option(
          'move',
          '迁居、换地方发展',
          seq(
            textNode('t10_move_where', '那一步，是从哪里走到了哪里？'),
            singleNode('t10_move_reason', '当时更像主动走，还是不得不走？', [
              option('active', '主动去试'),
              option('forced', '形势逼着走'),
              option('mixed', '两头都有'),
            ]),
            textNode('t10_move_scene', '刚到那里的头一阵子，最难适应的是哪一件事？'),
            textNode('t10_move_stage', '后来从什么时候开始，您觉得自己真的进入另一个阶段了？')
          )
        ),
        option(
          'career_change',
          '换行、转岗、改做别的',
          seq(
            textNode('t10_career_change_from_to', '如果用最直白的话说，您当时是从哪一头转到了哪一头？'),
            singleNode('t10_career_change_reason', '那次转变，最关键的起因是哪一种？', [
              option('opportunity', '看见了机会'),
              option('pressure', '原来的路走不动了'),
              option('person', '有人带了一把'),
              option('family', '家里要这么安排'),
            ]),
            textNode('t10_career_change_hesitate', '那时候您有没有犹豫、舍不得，或者不服气的地方？'),
            textNode('t10_career_change_result', '后来哪一点最说明，您真被带到了另一个阶段？'),
            textNode('t10_career_change_now', '现在回头看，那一步更像冒险、转机，还是被逼出来的一条新路？')
          )
        ),
        option(
          'marriage',
          '成家以后，整个人生阶段都变了',
          seq(
            textNode('t10_marriage_change', '成家以后，最先变掉的是哪一块？'),
            singleNode('t10_marriage_role', '更接近身份变了、责任变了，还是生活节奏全变了？', [
              option('identity', '身份变了'),
              option('duty', '责任变了'),
              option('pace', '日子节奏全变了'),
            ]),
            textNode('t10_marriage_after', '现在回看，那一步给您后来的人生带来的最大变化是什么？')
          )
        ),
        option(
          'era_change',
          '时代变化把我推到了另一个阶段',
          seq(
            textNode('t10_era_change_what', '您觉得当时最明显的外部变化，是什么？'),
            singleNode('t10_era_change_effect', '这种变化先动了您哪一块？', [
              option('work', '做事谋生'),
              option('place', '去留位置'),
              option('family', '家里安排'),
              option('mind', '想法眼界'),
            ]),
            textNode('t10_era_change_react', '您那时候是怎么应对的？'),
            textNode('t10_era_change_now', '现在回头看，那股时代的力量给您留下的最深印子是什么？')
          )
        ),
      ],
    },
    {
      id: 't11',
      title: '最拿得出手、最有分量的一件事',
      description: '可以是作品、成果、责任，也可以是一件忘不了的事。',
      icon: '重',
      phase: 'journey',
      content: '如果要记下一件最有分量的事，您更想从哪一种讲起？',
      answerMode: 'single',
      required: true,
      branchDepthLimits: {
        work: 5,
        role: 4,
        decision: 5,
        unforgettable: 4,
      },
      options: [
        option(
          'work',
          '一件作品、成果，或者做成的事',
          seq(
            textNode('t11_work_what', '那件事，您愿意先怎么称呼它？'),
            textNode('t11_work_story', '它最不容易的地方，在哪儿？'),
            textNode('t11_work_pride', '您最为它感到有分量的，是哪一点？'),
            textNode('t11_work_now', '现在回头看，它在您这一生里，算是一个什么位置？')
          )
        ),
        option(
          'role',
          '某一个角色、责任，我一直扛得很重',
          seq(
            textNode('t11_role_what', '那个角色，您最愿意怎么说它？'),
            singleNode('t11_role_type', '它更接近哪一头？', [
              option('family', '家里角色'),
              option('work', '工作责任'),
              option('community', '对别人承担的事'),
            ]),
            textNode('t11_role_weight', '最重的时候，您是怎么把它扛下来的？')
          )
        ),
        option(
          'decision',
          '一次关键决定，后来影响很深',
          seq(
            textNode('t11_decision_what', '那次决定，最简单地说，是做了什么取舍？'),
            textNode('t11_decision_before', '做决定前，您心里最难下的是哪一步？'),
            textNode('t11_decision_after', '后来什么最能说明，那次决定真把后面的路改了？'),
            textNode('t11_decision_now', '现在回看，您会说那是对、是值，还是只能说“那时候只能那样”？')
          )
        ),
        option(
          'unforgettable',
          '说不上最拿得出手，但有一件事我一直忘不了',
          seq(
            textNode('t11_unforgettable_what', '那件忘不了的事，最先浮现出来的是哪一个画面？'),
            textNode('t11_unforgettable_reason', '您觉得它为什么一直留在心里？'),
            textNode('t11_unforgettable_now', '现在再想起它，您最先冒出来的感觉是什么？')
          )
        ),
      ],
    },
    {
      id: 't12',
      title: '这条路后来怎么变了',
      description: '从“做下来”转到“后来变了什么”。',
      icon: '变',
      phase: 'journey',
      content: '走到后来，您觉得变化最大的是哪一块？',
      answerMode: 'single',
      required: true,
      branchDepthLimits: {
        line_of_work: 5,
        market: 5,
        family_duty: 4,
        retired_reset: 4,
        hard_to_say: 5,
      },
      options: [
        option(
          'line_of_work',
          '做的这门事本身变了',
          seq(
            textNode('t12_line_change', '您觉得它最明显是从哪儿开始变的？'),
            singleNode('t12_line_change_type', '更像是手艺变了、做法变了，还是外头认这门事的人变了？', [
              option('craft', '手艺做法变了'),
              option('people', '看这门事的人变了'),
              option('both', '里外都变了'),
            ]),
            textNode('t12_line_keep', '这些变化里，您最想守住的是哪一点？'),
            textNode('t12_line_now', '现在看，这门事和您年轻时最不像的地方是什么？')
          )
        ),
        option(
          'market',
          '市场、谋生方式、挣钱路子变了',
          seq(
            textNode('t12_market_change', '最早让您明显感觉到“路子变了”的，是哪一阵？'),
            textNode('t12_market_adjust', '那时候您是怎么调自己的？'),
            textNode('t12_market_loss', '变化里，您觉得最可惜失掉的是什么？'),
            textNode('t12_market_gain', '可如果要说得到了一点什么，又会是什么？')
          )
        ),
        option(
          'family_duty',
          '家庭责任把后来的路改了不少',
          seq(
            textNode('t12_family_duty_what', '后来家里哪一头的责任，最明显地改了您的路？'),
            textNode('t12_family_duty_adjust', '您为了顾住那头，自己做过什么调整？'),
            textNode('t12_family_duty_now', '现在回看，您更觉得那是牺牲，还是另一种成全？')
          )
        ),
        option(
          'retired_reset',
          '退休以后，整条路像重新排了一遍',
          seq(
            textNode('t12_retired_reset_before_after', '退休前后，您觉得最不一样的是哪一块？'),
            textNode('t12_retired_reset_pick', '后来您是怎么挑出“接下来怎么过”这件事的？'),
            textNode('t12_retired_reset_now', '现在这样的安排，最像您自己心里想要的日子吗？')
          )
        ),
        option(
          'hard_to_say',
          '变了很多，很难从一处说起',
          seq(
            multiNode('t12_hard_to_say_parts', '如果先拆开看，您觉得最明显的是哪几块一起在变？', [
              option('work', '做事方式'),
              option('place', '住的地方'),
              option('family', '家庭关系'),
              option('mind', '自己的想法'),
            ]),
            textNode('t12_hard_to_say_stage', '如果挑一个阶段来讲，哪一段变化最集中？'),
            textNode('t12_hard_to_say_now', '现在回看，这些变化最后把您带成了一个怎样的人？')
          )
        ),
      ],
    },
    {
      id: 't13',
      title: '成家、伴侣和家庭角色',
      description: '保留独立位置，但默认不硬逼。',
      icon: '家',
      phase: 'present',
      content: '如果从成家和家庭角色说起，哪一种更接近您愿意先聊的方向？',
      answerMode: 'single',
      required: true,
      branchDepthLimits: {
        marriage_story: 5,
        partner_influence: 5,
        duty_first: 4,
        defer: 2,
      },
      options: [
        option(
          'marriage_story',
          '我愿意顺着讲讲成家这一路',
          seq(
            textNode('t13_marriage_when', '那您愿意从什么时候开始记这段日子？'),
            textNode('t13_marriage_change', '成家以后，最先变掉的是哪一块？'),
            textNode('t13_marriage_hold', '后来这一头最不容易的，是哪一阵？'),
            textNode('t13_marriage_now', '现在回头看，这段关系在您一生里最重的分量是什么？')
          )
        ),
        option(
          'partner_influence',
          '伴侣对我后来的人生方向影响很大',
          seq(
            singleNode('t13_partner_area', '这种影响更接近哪一方面？', [
              option('work', '工作和谋生'),
              option('family', '家庭安排'),
              option('mind', '看事情的方式'),
              option('place', '去留与定居'),
            ]),
            textNode('t13_partner_scene', '有没有一件事，最能说明这种影响？'),
            textNode('t13_partner_now', '现在回头看，您会怎么说这份影响？'),
            textNode('t13_partner_judgement', '如果没有这层影响，您觉得后来的人生会差很多吗？')
          )
        ),
        option(
          'duty_first',
          '很多时候，是家庭责任先放在前头',
          seq(
            textNode('t13_duty_first_what', '当时最先压到您肩上的，主要是哪一种责任？'),
            textNode('t13_duty_first_choice', '为了顾住这头，您放下过、改过什么？'),
            textNode('t13_duty_first_now', '现在回看，您觉得这份责任把您变成了怎样的人？')
          )
        ),
        option(
          'defer',
          '这题我想轻一点，或者后面再说',
          seq(textNode('t13_defer_note', '好，这里我先轻轻记一笔，后面如果您愿意，我们再回来说。', {
            required: false,
            maxLength: 100,
            inputKind: 'short',
            placeholder: '比如：这段先略过，或只记一句。',
          }))
        ),
      ],
    },
    {
      id: 't14',
      title: '子女、徒弟、晚辈',
      description: '通用回忆录和首批非遗用户都能自然接住的一题。',
      icon: '传',
      phase: 'present',
      content: '如果说到晚辈，哪一种更接近您现在愿意先聊的方向？',
      answerMode: 'single',
      required: true,
      branchDepthLimits: {
        children: 5,
        apprentices: 5,
        both: 6,
        none_or_defer: 2,
      },
      options: [
        option(
          'children',
          '我想先说子女、晚辈这头',
          seq(
            textNode('t14_children_role', '如果从您和子女的关系说起，您觉得自己更像哪一种长辈？'),
            textNode('t14_children_proud', '这些年，您最看重、也最欣慰的一点是什么？'),
            textNode('t14_children_worry', '如果说还有点放不下，通常是哪一头？'),
            textNode('t14_children_message', '您最想留给他们的一样东西，会是什么？')
          )
        ),
        option(
          'apprentices',
          '我更想说徒弟、学生、跟着学的人',
          seq(
            textNode('t14_apprentices_start', '最早带人、教人，是从什么时候开始的？'),
            singleNode('t14_apprentices_way', '您更接近哪一种带法？', [
              option('strict', '要求比较严'),
              option('patient', '慢慢带着走'),
              option('practice', '边做边教'),
              option('mixed', '看人来带'),
            ]),
            textNode('t14_apprentices_best', '带徒弟这件事，最让您觉得难、也最见真章的是什么？'),
            textNode('t14_apprentices_legacy', '如果后来真有人把您的东西接过去，您最希望接走的是哪一点？')
          )
        ),
        option(
          'both',
          '子女和徒弟/学生，这两头我都想说',
          seq(
            singleNode('t14_both_first', '如果先开一头，您想先从哪边讲？', [
              option('children', '先说子女'),
              option('apprentices', '先说徒弟/学生'),
            ]),
            textNode('t14_both_same', '这两头放在一起看，您觉得自己最想传下去的，其实是一回事还是两回事？'),
            textNode('t14_both_difference', '可真正带起来时，您觉得对子女和对徒弟，最大的不同又是什么？'),
            textNode('t14_both_now', '现在回头看，这两头里哪一头最让您放心，哪一头最让您放不下？'),
            textNode('t14_both_legacy', '如果以后别人记您，您更希望别人记住您“养成了人”，还是“留下了东西”？')
          )
        ),
        option(
          'none_or_defer',
          '这题我想轻一点，或者先不展开',
          seq(textNode('t14_none_or_defer_note', '好，这里我先轻轻记一下，后面您想说时我们再慢慢补。', {
            required: false,
            maxLength: 100,
            inputKind: 'short',
            placeholder: '比如：这题先放一放。',
          }))
        ),
      ],
    },
    {
      id: 't15',
      title: '现在回头看当年的自己',
      description: '从这题开始明显进入回望一生型收束。',
      icon: '望',
      phase: 'present',
      content: '如果今天回头看当年的自己，哪一种说法更接近您现在的心情？',
      answerMode: 'single',
      required: true,
      branchDepthLimits: {
        agree: 4,
        regret_but_ok: 5,
        would_change: 5,
        hard_to_say: 3,
      },
      options: [
        option(
          'agree',
          '我大体认同当年的选择',
          seq(
            textNode('t15_agree_reason', '最让您认同的，是哪一步或哪一种活法？'),
            textNode('t15_agree_proof', '如果要举一个最说明这点的地方，您会举什么？'),
            textNode('t15_agree_now', '现在这样回头看，您最想对当年的自己说一句什么？')
          )
        ),
        option(
          'regret_but_ok',
          '也有遗憾，但我不后悔',
          seq(
            textNode('t15_regret_what', '如果只记一笔，这份遗憾更接近哪一种？'),
            textNode('t15_regret_why', '可您又为什么说“不后悔”？'),
            textNode('t15_regret_price', '那一步的代价，您觉得自己后来是怎么一点点消化掉的？'),
            textNode('t15_regret_now', '现在再说这件事，您心里更像是放下了，还是只是学会了带着它过？')
          )
        ),
        option(
          'would_change',
          '如果能重来，有一两处我会改一点',
          seq(
            textNode('t15_change_what', '您最想改动的，会是哪一处？'),
            textNode('t15_change_when', '您觉得当时如果换一种走法，最可能是在什么节点上改？'),
            textNode('t15_change_result', '如果真改了，您觉得后来的日子会好一些，还是只是会变成另一种难？'),
            textNode('t15_change_now', '今天能这么平静地回看这件事，对您来说说明了什么？')
          )
        ),
        option(
          'hard_to_say',
          '一时说不上来',
          seq(
            textNode('t15_hard_to_say_try', '那如果不急着下结论，您觉得当年的自己最像一个什么样的人？'),
            textNode('t15_hard_to_say_now', '现在的您，又最不像当年的哪一点？')
          )
        ),
      ],
    },
    {
      id: 't16',
      title: '这一生最值、最放不下的是什么',
      description: '很重的一题，默认克制，不做盘问。',
      icon: '重',
      phase: 'present',
      content: '如果把这一生往一起拢一拢，您更愿意先从哪一种说起？',
      answerMode: 'single',
      required: true,
      branchDepthLimits: {
        worthwhile: 4,
        cannot_let_go: 4,
        unfinished: 3,
        defer: 1,
      },
      options: [
        option(
          'worthwhile',
          '我想先说最值的那一部分',
          seq(
            textNode('t16_worthwhile_what', '如果只挑一件事或一段日子来记，您觉得最值的是哪一块？'),
            textNode('t16_worthwhile_why', '它为什么在您心里占这么重？'),
            textNode('t16_worthwhile_now', '现在回看，这份“值”更像安慰、成就，还是一种活过的证明？')
          )
        ),
        option(
          'cannot_let_go',
          '我更想说最放不下的人或事',
          seq(
            textNode('t16_cannot_let_go_what', '如果您愿意，只用最轻的方式记一笔，那份放不下更接近什么？'),
            textNode('t16_cannot_let_go_reason', '您觉得它为什么一直留在心里？'),
            textNode('t16_cannot_let_go_now', '现在和它相处，您更像是在守着它，还是在慢慢放它过去？')
          )
        ),
        option(
          'unfinished',
          '还有一点遗憾，或者一直没了结',
          seq(
            textNode('t16_unfinished_what', '如果只说一句，您觉得那件没了结的事更接近哪一类？'),
            textNode('t16_unfinished_now', '今天还能把它说出来，对您来说意味着什么？')
          )
        ),
        option(
          'defer',
          '这题我先轻轻带过',
          seq(textNode('t16_defer_close', '好，这一题我们就停在这里，不往重处追。您可以留一句很短的提示，也可以空着，后面想补再回来。', {
            required: false,
            maxLength: 100,
            inputKind: 'short',
            placeholder: '可以留空。比如：这题先轻轻带过。',
          }))
        ),
      ],
    },
    {
      id: 't17',
      title: '您想留给后人的是什么',
      description: '收束到“留下些什么”。',
      icon: '留',
      phase: 'blessing',
      content: '如果让您想一想，自己最想留给后人的是什么，您更愿意先从哪一种说起？',
      answerMode: 'single',
      required: true,
      branchDepthLimits: {
        words: 4,
        way_of_doing: 4,
        skill_or_experience: 5,
        both: 5,
      },
      options: [
        option(
          'words',
          '想留一句话、一种提醒',
          seq(
            textNode('t17_words_what', '如果只让您留一句最想说的话，会是什么？'),
            textNode('t17_words_to_whom', '您最想把这句话留给哪一类人？'),
            textNode('t17_words_why', '这句话为什么是您到今天最想留下的一句？')
          )
        ),
        option(
          'way_of_doing',
          '想留一种做事、做人的方式',
          seq(
            textNode('t17_way_what', '如果把这种方式说得最简单，它更像哪一句话、哪一个做法？'),
            textNode('t17_way_source', '您觉得自己是在哪些年里，把这套做法慢慢熬出来的？'),
            textNode('t17_way_future', '如果后来的人真记住这一点，您最希望他们怎么用？')
          )
        ),
        option(
          'skill_or_experience',
          '想留一门手艺、经验，或者一套门道',
          seq(
            textNode('t17_skill_what', '如果真要留下来，最核心的那一点是什么？'),
            singleNode('t17_skill_form', '您更希望它怎么留下来？', [
              option('people', '留在人身上'),
              option('words', '留成文字经验'),
              option('works', '留在作品或做法里'),
              option('mixed', '几种都要一点'),
            ]),
            textNode('t17_skill_hard', '可您最担心后来的人接不住的是哪一块？'),
            textNode('t17_skill_hope', '如果真有人接住了，您最希望他接住的到底是什么？')
          )
        ),
        option(
          'both',
          '既想留给家里人，也想留给更大一点的人群',
          seq(
            textNode('t17_both_family', '如果先说家里人，您最想留给他们哪一点？'),
            textNode('t17_both_public', '那如果放大一点，您又最想留给更后来的人什么？'),
            textNode('t17_both_diff', '这两种“留下”，在您心里最大的不同是什么？'),
            textNode('t17_both_now', '如果以后别人记住您，您更希望别人记住您留下了什么？')
          )
        ),
      ],
    },
    {
      id: 't18',
      title: '还有哪一段，现在不记以后会可惜',
      description: '最后的补遗题，兜底但不拖长。',
      icon: '补',
      phase: 'blessing',
      content: '最后我想给您留一个口子。哪一种更像您现在还想补记的一段？',
      answerMode: 'single',
      required: true,
      branchDepthLimits: {
        single_event: 4,
        important_person: 4,
        unsaid_words: 5,
        stop_here: 1,
      },
      options: [
        option(
          'single_event',
          '还有一件事，现在不记以后会可惜',
          seq(
            textNode('t18_event_what', '那件事，您愿意先用一句最简单的话把它记下来吗？'),
            textNode('t18_event_why', '它为什么一直留在您心里，觉得该记一笔？'),
            textNode('t18_event_now', '今天把它说出来，您觉得像是补了一笔、放下一点，还是只是终于没让它丢掉？')
          )
        ),
        option(
          'important_person',
          '还有一个重要的人，我还想再记一笔',
          seq(
            textNode('t18_person_who', '那个人，您想先怎么称呼他或她？'),
            textNode('t18_person_why', '您为什么觉得，如果现在不记，以后会可惜？'),
            textNode('t18_person_line', '如果只为他或她留一句，您最想留下哪一句？')
          )
        ),
        option(
          'unsaid_words',
          '还有一段一直没机会好好说的话',
          seq(
            textNode('t18_unsaid_to', '如果把这段话真正说出去，您最想对谁说？'),
            textNode('t18_unsaid_core', '那段话最核心的一句，会是什么？'),
            textNode('t18_unsaid_hold', '您觉得自己这些年为什么一直把它放在心里？'),
            textNode('t18_unsaid_now', '今天能把它说出来，对您来说更像是补上了什么？')
          )
        ),
        option(
          'stop_here',
          '今天先到这儿，已经差不多了',
          seq(textNode('t18_stop_here_saved', '好，今天先到这里。前面说过的内容已经保存好了，等您有空回来，我们还可以从这里继续补。', {
            required: false,
            maxLength: 80,
            inputKind: 'short',
            placeholder: '可以留空，不用再补。',
          }))
        ),
      ],
    },
  ],
};

function createPostQ1Questions(): MemoirRootQuestion[] {
  return [
    {
      id: 't2',
      title: '出生和家乡',
      description: '像 Q1 一样，先让老人选一条容易进入的路，再慢慢带出地点、照顾者和童年气味。',
      icon: '乡',
      phase: 'opening',
      content: '说到您的来处，出生地、长大的地方和心里认定的家乡，哪一种更接近您的情况？',
      hint: '不用一下子讲完整，先选最贴近的一项。后面我会陪您慢慢说到那个地方，还有照顾您长大的人。',
      answerMode: 'single',
      required: true,
      branchDepthLimits: { same_place: 5, different_place: 6, moved_often: 4 },
      options: [
        option('same_place', '出生地和家乡差不多是同一个地方', seq(
          textNode('t2_same_place_name', '那我先把这个地方记准。您更习惯怎么称呼它？', {
            inputKind: 'short',
            maxLength: 60,
            placeholder: '比如：某个村、镇、县城，或老家的叫法。',
          }),
          multiNode('t2_same_place_first_image', '一提起那里，您脑子里最先浮出来的是哪些画面？', [
            option('river', '河、水塘、井边'),
            option('fields', '田地、庄稼、山路'),
            option('street', '街坊邻里、集市'),
            option('home', '老屋、院子、灶台'),
            option('craft', '手艺、买卖、作坊'),
            option('people', '某几个一直记得的人'),
            option('not_sure', '一时说不上来'),
          ], { hint: '先挑几项就好，像给记忆定几个钉子。' }),
          singleNode('t2_same_place_caregiver', '小时候最常照看您、把您带在身边的人，更接近哪一类？', [
            option('parents', '父母为主'),
            option('grandparents', '祖辈为主'),
            option('relatives', '亲戚或邻里帮得多'),
            option('siblings', '兄姐也管得多'),
            option('mixed', '几个人一起照看'),
          ]),
          multiNode('t2_same_place_caregiver_impression', '想到这些照看您的人，下面哪些印象更贴近他们？', otherRelativeImpressionOptions, {
            hint: '如果是父母或几个人一起带大您，就按整体感觉先选几项，不用硬分成某一个人。',
          }),
          textNode('t2_same_place_one_scene', '如果愿意，只留一个很小的画面就好：小时候他们是怎么照看、提醒或管着您的？', {
            required: false,
            placeholder: '可以留空。想起来的话，写一个小画面就好。',
          })
        )),
        option('different_place', '出生地和后来长大的地方不太一样', seq(
          textNode('t2_birth_place_name', '我先记出生地。那个地方，您更愿意怎么称呼？', {
            inputKind: 'short',
            maxLength: 60,
            placeholder: '比如：出生在某村、某县、某地。',
          }),
          textNode('t2_grow_place_name', '再记长大的地方。后来主要是在哪里长起来的？', {
            inputKind: 'short',
            maxLength: 60,
            placeholder: '比如：后来搬到哪里、在哪儿读书或生活。',
          }),
          singleNode('t2_different_place_reason', '这两个地方不一样，主要是因为什么？', [
            option('family_move', '家里搬迁或投亲'),
            option('work_life', '父母工作、谋生安排'),
            option('study', '读书或成长安排'),
            option('era', '时代、环境推着走'),
            option('unclear', '记不太清具体原因'),
          ]),
          multiNode('t2_different_place_belonging', '如果说“家乡感”，更落在哪些地方？', [
            option('birth_place', '出生地有根'),
            option('grow_place', '长大的地方更亲'),
            option('people', '哪里有人，哪里像家'),
            option('food_language', '口音、饭菜、习惯最像家'),
            option('mixed', '两个地方都算'),
          ]),
          singleNode('t2_different_place_caregiver', '那段搬动或变化里，最让您觉得有人托着您的，是谁？', [
            option('father', '父亲'),
            option('mother', '母亲'),
            option('grandparents', '祖辈'),
            option('relatives', '亲戚或熟人'),
            option('self', '更多是自己慢慢适应'),
          ]),
          textNode('t2_different_place_scene', '如果把这段写进回忆录，您最想留下哪个场景：离开、到达，还是慢慢适应的某一天？')
        )),
        option('moved_often', '搬过几次，或者一时说不清哪里最算家乡', seq(
          multiNode('t2_moved_often_places', '如果不急着下结论，您记得比较深的地方有哪些？', [
            option('birth', '出生的地方'),
            option('childhood', '童年住过的地方'),
            option('school', '读书或学本事的地方'),
            option('work', '后来工作谋生的地方'),
            option('family', '成家后住过的地方'),
          ]),
          singleNode('t2_moved_often_anchor', '这些地方里，哪一种最像“把您养大”的力量？', [
            option('people', '人'),
            option('work', '做事和谋生'),
            option('hardship', '吃过的苦'),
            option('custom', '口音、饭菜、习惯'),
            option('not_sure', '现在还说不上来'),
          ]),
          textNode('t2_moved_often_one_place', '那我们先不定“家乡”两个字。您愿意先挑一个最有画面的地方，简单说说它吗？'),
          textNode('t2_moved_often_caregiver', '在那个地方，谁最常在您身边照看、提醒或管着您？', {
            inputKind: 'short',
            maxLength: 80,
            placeholder: '可以写称呼，如父亲、奶奶、邻居婶子，也可以留空。',
            required: false,
          })
        )),
      ],
    },
    {
      id: 't3',
      title: '后来和家乡的关系',
      description: '不问流水账，问人和地方之间的牵连。',
      icon: '归',
      phase: 'opening',
      content: '后来这些年，您和家乡之间的关系，更像下面哪一种？',
      hint: '这一题不是考时间线，只是帮我们找到“离开、留下、回望”里的那根线。',
      answerMode: 'single',
      required: true,
      branchDepthLimits: { left_and_returned: 5, always_local: 4, settled_elsewhere: 5 },
      options: [
        option('left_and_returned', '离开过，后来又回去过或常常回望', seq(
          singleNode('t3_left_reason', '当年离开，主要是被哪件事带出去的？', [
            option('study', '读书学本事'),
            option('work', '工作谋生'),
            option('marriage', '成家或亲人安排'),
            option('era', '时代和环境变化'),
            option('chance', '机缘巧合'),
          ]),
          multiNode('t3_return_feeling', '后来再回去，最明显的感觉是什么？', [
            option('familiar', '还是熟悉'),
            option('changed', '变化太大'),
            option('close_people_gone', '一些人不在了'),
            option('self_changed', '自己也变了'),
            option('mixed', '又亲又生'),
          ]),
          textNode('t3_return_scene', '有没有一次回去的场景，最能说明这种感觉？'),
          textNode('t3_return_meaning', '现在看，那片地方对您来说更像根、牵挂，还是一段已经走过的路？')
        )),
        option('always_local', '一直在本地，没真正离开太久', seq(
          singleNode('t3_local_position', '一直在本地这些年，您更像哪一种人？', [
            option('witness', '看着地方变化的人'),
            option('participant', '亲自参与变化的人'),
            option('caretaker', '守着家和人的人'),
            option('endurer', '被日子推着往前的人'),
          ]),
          multiNode('t3_local_change', '这些年本地变化最明显的是哪些？', [
            option('houses_roads', '房子和路'),
            option('people', '人情来往'),
            option('work', '谋生方式'),
            option('custom', '习惯和规矩'),
            option('children', '年轻人去留'),
          ]),
          textNode('t3_local_one_change', '如果只挑一处变化写下来，哪一处最能代表这些年？'),
          textNode('t3_local_self', '地方变了这么多，您觉得自己哪一点一直没变？')
        )),
        option('settled_elsewhere', '后来主要在外地安顿下来', seq(
          textNode('t3_elsewhere_place', '后来主要安顿下来的地方，您怎么称呼它？', {
            inputKind: 'short',
            maxLength: 60,
            placeholder: '比如：某城市、某县、某个社区。',
          }),
          singleNode('t3_elsewhere_start', '最初在外地站住脚，主要靠什么？', [
            option('work', '工作谋生'),
            option('family', '家人一起撑'),
            option('friends', '朋友熟人帮忙'),
            option('skill', '手艺或本事'),
            option('endure', '自己慢慢熬出来'),
          ]),
          multiNode('t3_elsewhere_missing', '离家久了，最容易想起老家的什么？', [
            option('people', '人'),
            option('food', '饭菜味道'),
            option('language', '口音和说话方式'),
            option('scene', '山水街巷'),
            option('festival', '年节规矩'),
          ]),
          textNode('t3_elsewhere_scene', '有没有一刻让您觉得：我真的在外地安顿下来了？'),
          textNode('t3_elsewhere_now', '现在回头看，老家和外地这两头，分别给了您什么？')
        )),
      ],
    },
    {
      id: 't4',
      title: '现在住哪里、在做什么',
      description: '从眼前生活进入，建立安全感，不急着深挖过去。',
      icon: '今',
      phase: 'opening',
      content: '我们先落到眼前。您现在的日子，更接近哪一种状态？',
      hint: '这一题可以轻一点，先把现在的生活样子放在这里。',
      answerMode: 'single',
      required: true,
      branchDepthLimits: { retired: 6, still_working: 6, family_care: 5, social_learning: 5, mixed: 6 },
      options: [
        option('retired', '已经退休，日子比以前松一些', seq(
          textNode('t4_retired_place', '我先记一下，您现在主要住在哪里？', {
            inputKind: 'short',
            maxLength: 60,
            placeholder: '比如：和家人同住、住老家、住某个小区。',
          }),
          multiNode('t4_retired_day', '平常一天里，哪些事情占得比较多？', [
            option('exercise', '锻炼走动'),
            option('friends', '和老朋友来往'),
            option('hobbies', '自己的爱好'),
            option('family', '照顾家里'),
            option('quiet', '安安静静过日子'),
            option('craft', '偶尔还做点熟悉的事'),
          ]),
          singleNode('t4_retired_feeling', '退休后，您更像是哪一种心情？', [
            option('resting', '终于能歇一歇'),
            option('empty', '一开始有点空'),
            option('still_useful', '还想继续发挥点作用'),
            option('new_stage', '像另一段新日子'),
          ]),
          textNode('t4_retired_scene', '现在的日子里，有没有一个小场景最能代表您眼下的状态？'),
          textNode('t4_retired_wish', '如果后面写到今天的您，您希望别人先看到您的哪一面？')
        )),
        option('still_working', '还在工作、赚钱，或做熟悉的事', seq(
          textNode('t4_working_what', '您现在还在做的这件事，怎么称呼最准确？', {
            inputKind: 'short',
            maxLength: 80,
            placeholder: '比如：还接活、种地、带徒弟、做买卖、上班。',
          }),
          singleNode('t4_working_way', '现在做这件事，更接近哪种节奏？', [
            option('regular', '比较固定'),
            option('flexible', '看情况做'),
            option('self_run', '自己安排张罗'),
            option('helping', '帮别人或帮家里'),
          ]),
          multiNode('t4_working_difference', '和年轻时相比，最不一样的是哪些？', [
            option('body', '体力不同了'),
            option('mind', '心态不同了'),
            option('market', '环境不同了'),
            option('skill', '手上更熟了'),
            option('people', '接触的人不同了'),
          ]),
          textNode('t4_working_reason', '是什么让您到现在还愿意继续做？'),
          textNode('t4_working_scene', '有没有一个最近发生的小事，能说明您现在还在怎样做事？')
        )),
        option('family_care', '主要在带孙辈、照顾家里', seq(
          singleNode('t4_family_care_role', '现在家里最常需要您照应的是哪一头？', [
            option('grandchildren', '孙辈/晚辈'),
            option('partner', '伴侣'),
            option('children', '子女家里'),
            option('household', '家务和日常安排'),
            option('mixed', '几头都要顾'),
          ]),
          multiNode('t4_family_care_feeling', '这份照顾里，哪些感受更贴近您？', [
            option('warm', '有温暖'),
            option('tired', '也会累'),
            option('needed', '觉得自己被需要'),
            option('limited', '自己的时间少了'),
            option('natural', '家里人就该互相照应'),
          ]),
          textNode('t4_family_care_day', '平常照顾家里的一天，大概从哪件事开始？'),
          textNode('t4_family_care_value', '现在回头看，您觉得这份家里的责任，最不容易也最值得的是什么？')
        )),
        option('social_learning', '在参加活动、学习、旅行，或做社会服务', seq(
          multiNode('t4_social_kinds', '这些年让您愿意走出去的事情主要有哪些？', [
            option('activity', '社区或朋友活动'),
            option('learning', '学习新东西'),
            option('travel', '走走看看'),
            option('service', '帮别人、做服务'),
            option('faith_interest', '信念、兴趣或爱好'),
          ]),
          singleNode('t4_social_start', '最初是谁或什么事，把您带进这些活动里的？', [
            option('self', '自己想试试'),
            option('friends', '朋友带着'),
            option('family', '家人鼓励'),
            option('retired', '退休后自然开始'),
            option('chance', '偶然碰上'),
          ]),
          textNode('t4_social_gain', '做这些事以后，您觉得自己哪一点被重新打开了？'),
          textNode('t4_social_scene', '有没有一次活动、学习或出门的经历，让您现在还记得？')
        )),
        option('mixed', '几种都有，很难只归到一类', seq(
          multiNode('t4_mixed_parts', '如果拆开看，您现在的日子由哪些部分拼在一起？', [
            option('work', '做事/赚钱'),
            option('family', '顾家/带孩子'),
            option('social', '活动/学习'),
            option('health', '养身体'),
            option('quiet', '给自己留点清静'),
          ]),
          singleNode('t4_mixed_center', '这些里面，哪一块最像现在生活的中心？', [
            option('family', '家里'),
            option('self', '自己身体和心情'),
            option('work', '还在做的事'),
            option('balance', '几头平衡'),
          ]),
          textNode('t4_mixed_day', '如果用普通的一天来写现在的您，这一天会从哪里开始？'),
          textNode('t4_mixed_self', '现在这个阶段的您，和年轻时最大的不同是什么？'),
          textNode('t4_mixed_later_link', '后面聊到一生经历时，您希望我记住现在的您是哪种状态？')
        )),
      ],
    },
    {
      id: 't5',
      title: '谁影响了人生方向',
      description: '继续信任建立，但开始接向人生主线。',
      icon: '引',
      phase: 'opening',
      content: '前面说到人和地方。再想一想，谁或哪类人，对您后来的人生方向影响最深？',
      hint: '这里不一定要说“伟大影响”，有时一句话、一次安排、一个眼神，也会改变人走哪条路。',
      answerMode: 'single',
      required: true,
      branchDepthLimits: { family: 6, teacher: 5, friend: 5, many_factors: 5 },
      options: [
        option('family', '父母、家人或长辈影响最大', seq(
          singleNode('t5_family_who', '家里人里面，您最先想到谁？', [
            option('father', '父亲'),
            option('mother', '母亲'),
            option('grandparents', '祖辈'),
            option('siblings', '兄姐或亲戚'),
            option('family_group', '不是一个人，是整个家'),
          ]),
          multiNode('t5_family_influence_kind', '这份影响更像哪几种？', [
            option('character', '做人做事'),
            option('work', '后来做什么'),
            option('where', '去哪里、留哪里'),
            option('skill', '学本事、进门路'),
            option('responsibility', '承担责任'),
          ]),
          textNode('t5_family_one_sentence', '他/她有没有一句话、一个做法，您到现在还记得？'),
          textNode('t5_family_turning', '后来哪一步最能说明：这份影响真的改变了您？'),
          textNode('t5_family_now', '现在回头看，您更感激这份影响，还是也有一点复杂？')
        )),
        option('teacher', '老师、师傅、前辈或同学影响很大', seq(
          textNode('t5_teacher_name', '这位老师、师傅或前辈，您愿意怎么称呼他/她？', {
            inputKind: 'short',
            maxLength: 60,
            placeholder: '可以写姓氏、称呼，也可以写“某位师傅”。',
          }),
          singleNode('t5_teacher_kind', '他/她主要是在什么地方影响了您？', [
            option('study', '读书学习'),
            option('skill', '手艺和本事'),
            option('vision', '眼界和想法'),
            option('discipline', '规矩和要求'),
            option('confidence', '给了信心'),
          ]),
          textNode('t5_teacher_scene', '有没有一个场景最能说明他/她当时怎么带您、点您或要求您？'),
          textNode('t5_teacher_after', '后来您身上哪一点，最像是从他/她那里留下来的？')
        )),
        option('friend', '朋友、熟人、伴侣或路上遇到的人推了一把', seq(
          singleNode('t5_friend_type', '这类人更接近哪一种关系？', [
            option('friend', '朋友熟人'),
            option('partner', '伴侣'),
            option('colleague', '同事搭档'),
            option('client', '主顾客户'),
            option('chance_person', '偶然遇到的人'),
          ]),
          multiNode('t5_friend_push', '他/她对您的推动，更像哪几种？', [
            option('job', '带来机会'),
            option('place', '带到新的地方'),
            option('mind', '改变想法'),
            option('support', '困难时撑了一把'),
            option('challenge', '也曾让您为难'),
          ]),
          textNode('t5_friend_scene', '您最记得和这个人有关的哪件事？'),
          textNode('t5_friend_if_not', '如果没有这个人，您觉得后来那条路会不会不一样？')
        )),
        option('many_factors', '说不上某一个人，是很多事情推着走', seq(
          multiNode('t5_many_factors_parts', '如果拆开看，推动您的主要有哪些力量？', [
            option('family', '家里安排'),
            option('era', '时代变化'),
            option('money', '生活压力'),
            option('chance', '机缘巧合'),
            option('self', '自己硬做选择'),
          ]),
          singleNode('t5_many_factors_stage', '这些力量最集中地发生在哪个阶段？', [
            option('teen', '少年青年时'),
            option('start_work', '刚开始谋生时'),
            option('family_stage', '成家后'),
            option('middle_age', '中年以后'),
            option('unclear', '分不清是哪一段'),
          ]),
          textNode('t5_many_factors_scene', '如果只挑一个节点，哪件事最像把您推上后来那条路的开头？'),
          textNode('t5_many_factors_self', '被很多事推着走的时候，您自己心里有没有一个“不想丢”的东西？')
        )),
      ],
    },
    {
      id: 't6',
      title: '第一次真正开始走这条路',
      description: '人生主线从这里开始，问起点，不写履历表。',
      icon: '起',
      phase: 'journey',
      content: '如果说您后来真正走上的那条路，它最早是从哪一种起点开始的？',
      hint: '这里可以说职业、谋生、手艺、家庭安排，也可以说“那时没得选”。我们先找起点，再慢慢往里问。',
      answerMode: 'single',
      required: true,
      branchDepthLimits: { career_start: 6, business_start: 5, craft_start: 6, pushed_start: 5 },
      options: [
        option('career_start', '从一份工作、岗位或职业起点开始', seq(
          textNode('t6_career_first_job', '那份最早把您带上路的工作，怎么称呼最合适？', {
            inputKind: 'short',
            maxLength: 80,
            placeholder: '比如：进厂、当老师、跑业务、做某个岗位。',
          }),
          singleNode('t6_career_entry_way', '最初是怎么进去的？', [
            option('assigned', '分配或安排'),
            option('introduced', '有人介绍'),
            option('self_find', '自己找来的'),
            option('exam', '考试或选拔'),
            option('mixed', '几条路凑在一起'),
          ]),
          multiNode('t6_career_first_feeling', '刚开始时，最明显的感受有哪些？', [
            option('fresh', '新鲜'),
            option('nervous', '紧张'),
            option('hard', '很吃力'),
            option('hopeful', '有盼头'),
            option('no_choice', '没太多选择'),
          ]),
          textNode('t6_career_first_scene', '有没有第一天、第一次做成或第一次出错的场景，让您一直记得？'),
          textNode('t6_career_learned', '那段起步最先教会您的，不是技术的话，会是什么？')
        )),
        option('business_start', '从做买卖、务农、谋生开始', seq(
          textNode('t6_business_kind', '那时候主要靠什么谋生？', {
            inputKind: 'short',
            maxLength: 80,
            placeholder: '比如：种地、摆摊、跑货、做零工、开店。',
          }),
          singleNode('t6_business_reason', '最初做这件事，主要是为什么？', [
            option('feed_family', '先顾家吃饭'),
            option('learn_skill', '一边学一边做'),
            option('follow_family', '跟着家里一起做'),
            option('chance', '碰巧赶上了'),
            option('survive', '日子逼着往前走'),
          ]),
          multiNode('t6_business_hard_parts', '刚开始最难的是哪些？', [
            option('money', '本钱和收入'),
            option('people', '和人打交道'),
            option('body', '体力辛苦'),
            option('skill', '手上不熟'),
            option('uncertain', '不稳定'),
          ]),
          textNode('t6_business_day', '那时候普通的一天，大概是怎么从早忙到晚的？'),
          textNode('t6_business_stand', '后来从哪一刻开始，您觉得这条谋生路算是慢慢站住了？')
        )),
        option('craft_start', '从手艺、拜师、入行或学本事开始', seq(
          singleNode('t6_craft_entry', '最初入门，更接近哪一种？', [
            option('family', '家里带着入门'),
            option('master', '拜师学艺'),
            option('self', '自己摸索'),
            option('school', '学校或班上系统学'),
            option('workshop', '在单位/作坊里学出来'),
          ]),
          textNode('t6_craft_master_or_place', '如果有师傅、前辈或一个学艺的地方，您愿意先怎么称呼他/它？', {
            inputKind: 'short',
            maxLength: 80,
            placeholder: '比如：某位师傅、家里长辈、某个作坊。',
          }),
          multiNode('t6_craft_first_threshold', '刚入门时，最先卡住您的是哪些？', [
            option('hands', '手上功夫'),
            option('rules', '规矩门道'),
            option('patience', '耐心和熬劲'),
            option('materials', '材料工具'),
            option('recognition', '别人认不认可'),
          ]),
          textNode('t6_craft_first_scene', '有没有一个学本事的画面，最能说明您那时怎么一点点入门？'),
          textNode('t6_craft_become_own', '后来什么时候，您觉得这门本事开始真正变成自己的东西？')
        )),
        option('pushed_start', '是被安排、形势所迫，慢慢走上去的', seq(
          singleNode('t6_pushed_force', '当时把您推上去的，主要是哪一股力量？', [
            option('family', '家里安排'),
            option('economy', '日子要紧'),
            option('era', '外面形势变化'),
            option('duty', '责任落到身上'),
            option('mixed', '几件事一起压过来'),
          ]),
          multiNode('t6_pushed_mood', '刚被推着走的时候，心里更像哪些感觉？', [
            option('resigned', '认了'),
            option('afraid', '有点怕'),
            option('angry', '也有不甘'),
            option('practical', '先把日子过下去'),
            option('unclear', '当时也说不清'),
          ]),
          textNode('t6_pushed_scene', '有没有一个瞬间，让您知道“这条路我得走下去了”？'),
          textNode('t6_pushed_turn', '后来这条被推着走的路，有没有慢慢走出一点自己的选择？')
        )),
      ],
    },
    {
      id: 't7',
      title: '那时候靠什么把日子立住',
      description: '问支撑力，不问收入表。',
      icon: '立',
      phase: 'journey',
      content: '在刚走上路的那段日子里，您主要靠什么把生活撑住、把日子立住？',
      hint: '可以是手艺、工作、家人、买卖，也可以是东一段西一段的硬撑。',
      answerMode: 'single',
      required: true,
      branchDepthLimits: { skill_work: 5, family_support: 5, business_side_job: 5, patchwork: 4 },
      options: [
        option('skill_work', '主要靠一门本事、工作或固定活计', seq(
          textNode('t7_skill_work_what', '最让您心里有底的，是哪门本事或哪份活？', { inputKind: 'short', maxLength: 80 }),
          singleNode('t7_skill_work_stable', '它当时稳不稳？', [
            option('stable', '比较稳定'),
            option('seasonal', '忙闲不一样'),
            option('uncertain', '并不太稳'),
            option('improving', '后来慢慢稳了'),
          ]),
          multiNode('t7_skill_work_cost', '靠它立住日子，您付出的主要是什么？', [
            option('time', '时间'),
            option('body', '体力'),
            option('patience', '耐心'),
            option('face', '面子和委屈'),
            option('family_time', '陪家人的时间'),
          ]),
          textNode('t7_skill_work_scene', '哪一件事最能说明，您是真的靠它把日子撑起来了？')
        )),
        option('family_support', '更多是一家人一起扛过来的', seq(
          singleNode('t7_family_who', '那时候家里谁和您一起扛得最多？', [
            option('partner', '伴侣'),
            option('parents', '父母'),
            option('siblings', '兄弟姐妹'),
            option('children', '子女也早早懂事'),
            option('whole_family', '一家人一起'),
          ]),
          multiNode('t7_family_division', '家里大概是怎么分担的？', [
            option('earn', '有人外头挣钱'),
            option('home', '有人顾家里'),
            option('borrow_save', '借、攒、省着过'),
            option('care', '照顾老人孩子'),
            option('mixed', '几头一起顶'),
          ]),
          textNode('t7_family_hard_scene', '一家人一起扛的时候，哪一幕最不容易？'),
          textNode('t7_family_pride', '现在回头看，您最想替家里人记下一句什么？')
        )),
        option('business_side_job', '靠买卖、副业、兼差，一点点拼起来', seq(
          multiNode('t7_side_job_kinds', '那时候做过哪些能换来日子的门路？', [
            option('trade', '买卖'),
            option('labor', '临时工/力气活'),
            option('craft', '手艺零活'),
            option('farming', '农活副业'),
            option('service', '帮人跑腿服务'),
          ]),
          singleNode('t7_side_job_key', '其中最关键的一块是什么？', [
            option('money', '最能挣钱'),
            option('stable', '最稳定'),
            option('people', '最靠人脉'),
            option('skill', '最靠手艺'),
            option('mixed', '说不清哪块最关键'),
          ]),
          textNode('t7_side_job_day', '那样拼日子的一天，通常从什么事开始？'),
          textNode('t7_side_job_after', '这段经历后来给您留下的本事，是什么？')
        )),
        option('patchwork', '东一段西一段，说不上靠哪一样', seq(
          multiNode('t7_patchwork_parts', '如果拆开看，哪些东西一起撑住了那段日子？', [
            option('odd_jobs', '零工杂活'),
            option('family', '家里帮衬'),
            option('saving', '省吃俭用'),
            option('borrowing', '借一点周转'),
            option('luck', '碰上一点机会'),
          ]),
          textNode('t7_patchwork_key_period', '有没有某一阵子特别关键，熬过去以后才松了一口气？'),
          textNode('t7_patchwork_self', '现在回头看，那段“先过下去”的日子，把您磨出了什么？')
        )),
      ],
    },
    {
      id: 't8',
      title: '最难的一关',
      description: '敏感题克制，愿说才深入，不愿说就收住。',
      icon: '难',
      phase: 'journey',
      content: '这条路上总会有难走的一关。对您来说，最先浮出来的是哪一种？',
      hint: '这题可以轻一点。能说多少说多少，不想说细也完全可以。',
      answerMode: 'single',
      required: true,
      branchDepthLimits: { skill: 5, money: 4, family: 4, health: 3, defer: 1 },
      options: [
        option('skill', '能力、技术、本事上的难关', seq(
          textNode('t8_skill_block', '那一关最卡您的，是哪一步或哪件事？'),
          multiNode('t8_skill_try', '您当时主要靠哪些办法往前过？', [
            option('practice', '反复练'),
            option('ask', '请教别人'),
            option('observe', '自己看、自己琢磨'),
            option('endure', '硬熬'),
            option('change_way', '换一种做法'),
          ]),
          textNode('t8_skill_turn', '后来哪一刻让您觉得，这关终于有点过去了？'),
          textNode('t8_skill_after', '过了这一关以后，您身上最不一样的是什么？')
        )),
        option('money', '经济压力、手头紧、日子难撑', seq(
          textNode('t8_money_period', '如果只记一个最紧的阶段，大概是什么时候？', { inputKind: 'short', maxLength: 80, required: false }),
          singleNode('t8_money_support', '那时候主要靠什么顶过去？', [
            option('self', '自己硬撑'),
            option('family', '家里人一起扛'),
            option('borrow', '借一点、周转一点'),
            option('friends', '有人帮了一把'),
            option('mixed', '很多办法凑在一起'),
          ]),
          textNode('t8_money_scene', '那段日子里，有没有一个小细节最能说明“难”？'),
          textNode('t8_money_after', '后来日子松一点以后，您对钱、对生活的看法有没有变？')
        )),
        option('family', '家庭变故、家里那头的难', seq(
          singleNode('t8_family_talk_level', '这件事现在说起来，您更愿意到哪一步？', [
            option('can_talk', '可以平静说一说'),
            option('brief', '只能点到为止'),
            option('not_detail', '不想讲细节'),
          ]),
          textNode('t8_family_weight', '如果只用很轻的方式记一笔，那件事最重的地方是什么？', { required: false }),
          textNode('t8_family_changed', '那一关过去以后，您觉得自己哪一点被改变了？')
        )),
        option('health', '身体健康上的难关', seq(
          singleNode('t8_health_effect', '那次健康上的难，主要影响了哪一头？', [
            option('work', '做事工作'),
            option('family', '照顾家里'),
            option('mind', '心气和想法'),
            option('pace', '生活节奏'),
          ]),
          textNode('t8_health_adjust', '后来您是怎么一点点调整过来的？'),
          textNode('t8_health_now', '现在回头看，身体这件事教会您什么？')
        )),
        option('defer', '这个我不想细说', seq(
          textNode('t8_defer_note', '好，这一关我们先不往里问。您愿意只留一句很轻的提示吗？', {
            required: false,
            inputKind: 'short',
            maxLength: 100,
            placeholder: '可以留空，比如：这段先不展开。',
          })
        )),
      ],
    },
    {
      id: 't9',
      title: '谁帮过或拦过',
      description: '把关键人物落成可写片段。',
      icon: '人',
      phase: 'journey',
      content: '关键时候，有人帮一把，也可能有人拦一下。您最先想到哪一种？',
      hint: '不急着评价对错，我们先把当时的人和事记清楚。',
      answerMode: 'single',
      required: true,
      branchDepthLimits: { helper: 5, blocker: 4, self_only: 4, many_people: 5 },
      options: [
        option('helper', '有一位或几位贵人帮过我', seq(
          textNode('t9_helper_who', '这位帮过您的人，您愿意怎么称呼他/她？', { inputKind: 'short', maxLength: 80 }),
          singleNode('t9_helper_help_type', '他/她帮您的方式更接近哪一种？', [
            option('chance', '给机会'),
            option('teach', '教本事'),
            option('money', '经济上帮一把'),
            option('speak', '替您说话'),
            option('company', '困难时陪着撑住'),
          ]),
          textNode('t9_helper_scene', '您最记得他/她帮您的哪个场景？'),
          textNode('t9_helper_after', '这份帮助后来把您带到了哪里，或让您少走了哪段弯路？')
        )),
        option('blocker', '也有人拦过、难为过，或者让路更难走', seq(
          singleNode('t9_blocker_relation', '这个阻力更接近哪一种？', [
            option('person', '具体某个人'),
            option('family', '家里不同意'),
            option('workplace', '单位/行当里的阻力'),
            option('custom', '规矩和偏见'),
            option('era', '环境本身难'),
          ]),
          singleNode('t9_blocker_result', '后来这份阻力对您更像什么？', [
            option('delay', '拖慢了路'),
            option('test', '成了考验'),
            option('redirect', '逼到另一条路上'),
            option('scar', '留下了一点伤'),
          ]),
          textNode('t9_blocker_scene', '如果愿意说，哪件事最能说明当时怎么被拦了一下？'),
          textNode('t9_blocker_now', '现在回头看，您会怎么理解那个人或那份阻力？')
        )),
        option('self_only', '很多时候只能靠自己', seq(
          multiNode('t9_self_only_what', '说“靠自己”，主要靠的是哪些东西？', [
            option('endure', '能熬'),
            option('learn', '肯学'),
            option('work_hard', '肯吃苦'),
            option('decide', '自己拿主意'),
            option('adapt', '会适应'),
          ]),
          textNode('t9_self_only_scene', '有没有一件事最能说明，那个时候确实没人能替您扛？'),
          textNode('t9_self_only_price', '一个人扛过来，给您留下的代价和底气分别是什么？')
        )),
        option('many_people', '很多人都影响过，很难只说一个', seq(
          multiNode('t9_many_people_types', '这些人里，主要有哪些类型？', [
            option('family', '家里人'),
            option('teachers', '老师前辈'),
            option('friends', '朋友同事'),
            option('partner', '伴侣'),
            option('customers', '主顾客户'),
          ]),
          singleNode('t9_many_people_pick', '如果今天先挑一个最该写进回忆录的人，您会先挑哪一类？', [
            option('helped_most', '帮得最多的人'),
            option('changed_path', '改变路的人'),
            option('remembered', '一直忘不了的人'),
            option('hard_to_choose', '还是很难选'),
          ]),
          textNode('t9_many_people_scene', '那我们先留一个共同点：这些人给您的人生，留下了什么？'),
          textNode('t9_many_people_later', '后面如果生成回忆录，您希望这些人被写成“贵人”，还是写成“一路上的人”？')
        )),
      ],
    },
    {
      id: 't10',
      title: '哪一步带到另一个阶段',
      description: '抓转折，不做年表。',
      icon: '转',
      phase: 'journey',
      content: '如果挑一个转折点，哪一步最像把您带到了人生另一个阶段？',
      hint: '转折不一定惊天动地，也可能是搬一次家、换一份活、成一个家。',
      answerMode: 'single',
      required: true,
      branchDepthLimits: { move: 5, career_change: 6, marriage: 4, era_change: 5 },
      options: [
        option('move', '迁居、离开或换了生活地方', seq(
          textNode('t10_move_from_to', '那一步大概是从哪里到哪里？', { inputKind: 'short', maxLength: 100 }),
          singleNode('t10_move_drive', '这次迁动更像是主动还是被推着？', [
            option('active', '主动想试'),
            option('forced', '形势逼着'),
            option('family', '家里安排'),
            option('mixed', '两头都有'),
          ]),
          multiNode('t10_move_changed', '换地方以后，最先变的是哪些？', [
            option('work', '做事谋生'),
            option('people', '身边的人'),
            option('mind', '想法眼界'),
            option('family', '家里安排'),
            option('identity', '自己身份'),
          ]),
          textNode('t10_move_scene', '到新地方以后，哪一幕让您知道“我真的到另一个阶段了”？'),
          textNode('t10_move_now', '现在看，那次迁动是把您带远了，还是把您带开了？')
        )),
        option('career_change', '换行、转岗，或做事方式变了', seq(
          textNode('t10_change_before_after', '那次变化前后，您分别在做什么？', { inputKind: 'short', maxLength: 120 }),
          singleNode('t10_change_reason', '为什么会转？', [
            option('opportunity', '看见机会'),
            option('pressure', '原来的路走不动'),
            option('person', '有人带了一把'),
            option('family', '家里需要'),
            option('era', '时代环境变了'),
          ]),
          multiNode('t10_change_hard', '转的时候最难适应的是什么？', [
            option('skill', '本事要重来'),
            option('people', '人脉环境变了'),
            option('income', '收入不稳'),
            option('face', '面子和身份'),
            option('confidence', '心里没底'),
          ]),
          textNode('t10_change_scene', '有没有一个小场景最能说明那次转变的难？'),
          textNode('t10_change_result', '后来什么最能说明，那次转变真的把人生带进了新阶段？')
        )),
        option('marriage', '结婚成家以后，人生阶段变了', seq(
          singleNode('t10_marriage_changed', '成家后最先变的是什么？', [
            option('duty', '责任'),
            option('pace', '日子节奏'),
            option('money', '花钱和谋生'),
            option('place', '住处和去留'),
            option('mind', '心态'),
          ]),
          textNode('t10_marriage_scene', '有没有一件小事，让您忽然觉得自己真的成了家里顶事的人？'),
          textNode('t10_marriage_now', '现在回头看，成家给您带来的最大重量是什么？')
        )),
        option('era_change', '时代变化把人带到了新阶段', seq(
          singleNode('t10_era_kind', '那次时代变化，最先落到您身上的是哪一头？', [
            option('work', '工作谋生'),
            option('place', '去留位置'),
            option('family', '家里安排'),
            option('market', '市场和行当'),
            option('mind', '想法眼界'),
          ]),
          multiNode('t10_era_response', '面对变化，您当时主要怎么应对？', [
            option('follow', '跟着变'),
            option('wait', '先观望'),
            option('learn', '重新学'),
            option('hold', '守住原来的东西'),
            option('forced', '被推着走'),
          ]),
          textNode('t10_era_scene', '哪一件事最能说明那个时代真的变了？'),
          textNode('t10_era_self', '时代变了以后，您觉得自己被迫改变了什么，又守住了什么？')
        )),
      ],
    },
    {
      id: 't11',
      title: '最拿得出手的一件事',
      description: '把成就写成人的片段，而不是奖项清单。',
      icon: '重',
      phase: 'journey',
      content: '一路走到这里，如果只先记一件最有分量的事，您想从哪一种讲起？',
      hint: '它可以是作品、责任、决定，也可以只是一件别人未必知道但您心里很重的事。',
      answerMode: 'single',
      required: true,
      branchDepthLimits: { work: 5, role: 4, decision: 5, unforgettable: 4 },
      options: [
        option('work', '一件作品、成果，或做成的事', seq(
          textNode('t11_work_name', '这件事或这个成果，您愿意怎么称呼它？', { inputKind: 'short', maxLength: 100 }),
          multiNode('t11_work_weight', '它的分量主要在哪些地方？', [
            option('hard', '做得不容易'),
            option('skill', '体现本事'),
            option('people', '帮到别人'),
            option('recognition', '被人认可'),
            option('self_proof', '证明自己'),
          ]),
          textNode('t11_work_scene', '它最不容易的那一幕，发生在哪里？'),
          textNode('t11_work_now', '现在回头看，它在您一生里算什么位置？')
        )),
        option('role', '某个角色或责任，我一直扛得很重', seq(
          singleNode('t11_role_type', '这个角色更接近哪一类？', [
            option('family', '家里角色'),
            option('work', '工作责任'),
            option('community', '对别人承担的事'),
            option('master', '师傅/长辈/带人的角色'),
          ]),
          textNode('t11_role_how', '最重的时候，您是怎么把它扛下来的？'),
          textNode('t11_role_seen', '别人有没有真正看见这份责任？如果没有，您希望现在怎么记它？')
        )),
        option('decision', '一次关键决定，后来影响很深', seq(
          textNode('t11_decision_what', '那次决定，最简单地说，是做了什么取舍？'),
          singleNode('t11_decision_hardest', '当时最难的是哪一头？', [
            option('family', '家里'),
            option('money', '钱和日子'),
            option('future', '前途不确定'),
            option('people', '别人不理解'),
            option('self', '自己心里过不去'),
          ]),
          textNode('t11_decision_scene', '做决定前后，哪一幕最清楚？'),
          textNode('t11_decision_after', '后来什么最能说明，那次决定真的改变了后面的路？')
        )),
        option('unforgettable', '说不上最拿得出手，但有一件事一直忘不了', seq(
          textNode('t11_unforgettable_image', '那件事最先浮出来的是哪个画面？'),
          singleNode('t11_unforgettable_reason', '它一直忘不了，更像因为什么？', [
            option('warm', '温暖'),
            option('regret', '遗憾'),
            option('shock', '震动'),
            option('pride', '自豪'),
            option('lesson', '教训'),
          ]),
          textNode('t11_unforgettable_now', '现在再想起它，您最想替当时的自己说什么？')
        )),
      ],
    },
    {
      id: 't12',
      title: '这条路后来怎么变了',
      description: '从起点走向变迁，问人如何应对变化。',
      icon: '变',
      phase: 'journey',
      content: '走到后来，您觉得变化最大的，是哪一块？',
      hint: '变化可以是行业、市场、家庭责任，也可以是退休后重新安排自己。',
      answerMode: 'single',
      required: true,
      branchDepthLimits: { line_of_work: 5, market: 5, family_duty: 4, retired_reset: 4, hard_to_say: 5 },
      options: [
        option('line_of_work', '做的这门事本身变了', seq(
          singleNode('t12_line_change_type', '它最明显是哪里变了？', [
            option('craft', '做法/技术变了'),
            option('people', '看这件事的人变了'),
            option('tools', '工具材料变了'),
            option('rules', '规矩标准变了'),
            option('both', '里外都变了'),
          ]),
          textNode('t12_line_when', '您最早从什么时候感觉到它真的不一样了？'),
          textNode('t12_line_keep', '这些变化里，您最想守住的是什么？'),
          textNode('t12_line_now', '现在这门事和年轻时最不像的地方是什么？')
        )),
        option('market', '市场、谋生方式、挣钱路子变了', seq(
          singleNode('t12_market_signal', '最早让您感到“路子变了”的信号是什么？', [
            option('customers', '客户/主顾变了'),
            option('price', '价格收入变了'),
            option('platform', '渠道平台变了'),
            option('competition', '竞争变了'),
            option('demand', '人们需要的东西变了'),
          ]),
          multiNode('t12_market_adjust', '您当时怎么调整自己？', [
            option('learn', '学新东西'),
            option('change_product', '改做法/改产品'),
            option('find_people', '找新的人和渠道'),
            option('hold', '守住原来的东西'),
            option('reduce', '慢慢少做'),
          ]),
          textNode('t12_market_loss_gain', '变化里，您觉得最可惜失去的是什么？又得到了一点什么？'),
          textNode('t12_market_self', '这段变化把您磨成了一个怎样做事的人？')
        )),
        option('family_duty', '家庭责任把后来的路改了不少', seq(
          singleNode('t12_family_duty_type', '后来最牵动您的家庭责任是哪一头？', [
            option('children', '子女'),
            option('parents', '父母长辈'),
            option('partner', '伴侣'),
            option('grandchildren', '孙辈'),
            option('whole_family', '整个家'),
          ]),
          textNode('t12_family_duty_adjust', '为了顾住这头，您放下过或改变过什么？'),
          textNode('t12_family_duty_now', '现在回头看，那更像牺牲，还是另一种成全？')
        )),
        option('retired_reset', '退休以后，整条路像重新排了一遍', seq(
          multiNode('t12_retired_reset_changes', '退休前后，变化最明显的是哪些？', [
            option('time', '时间'),
            option('identity', '身份'),
            option('people', '来往的人'),
            option('money', '收入安排'),
            option('mind', '心态'),
          ]),
          textNode('t12_retired_reset_pick', '后来您是怎么慢慢安排“接下来怎么过”的？'),
          textNode('t12_retired_reset_now', '现在这样的安排，最像您心里想要的日子吗？')
        )),
        option('hard_to_say', '变了很多，很难从一处说起', seq(
          multiNode('t12_hard_to_say_parts', '如果先拆开看，哪些一起在变？', [
            option('work', '做事方式'),
            option('place', '住的地方'),
            option('family', '家庭关系'),
            option('mind', '自己的想法'),
            option('body', '身体和精力'),
          ]),
          singleNode('t12_hard_to_say_stage', '变化最集中的，大概是哪一段？', [
            option('young', '年轻起步时'),
            option('middle', '中年承担时'),
            option('late', '年纪渐长以后'),
            option('all_along', '一路都在变'),
          ]),
          textNode('t12_hard_to_say_one', '那我们先挑最有画面的一处变化，它是什么？'),
          textNode('t12_hard_to_say_now', '这些变化最后把您带成了一个怎样的人？')
        )),
      ],
    },
    {
      id: 't13',
      title: '成家、伴侣和家庭角色',
      description: '敏感但重要，允许轻轻绕开。',
      icon: '家',
      phase: 'present',
      content: '如果从成家、伴侣和家庭角色说起，您更愿意先聊哪一头？',
      hint: '这题不硬追。愿意说我们就慢慢说，不愿意展开也可以先轻轻放下。',
      answerMode: 'single',
      required: true,
      branchDepthLimits: { marriage_story: 5, partner_influence: 5, duty_first: 4, defer: 2 },
      options: [
        option('marriage_story', '我愿意讲讲成家这一路', seq(
          textNode('t13_marriage_when', '这段日子，您愿意从哪个时候开始记？', { inputKind: 'short', maxLength: 80, required: false }),
          multiNode('t13_marriage_change', '成家以后，最先变的是哪些？', [
            option('place', '住处'),
            option('money', '钱和日子'),
            option('duty', '责任'),
            option('mind', '心态'),
            option('people', '和亲人的关系'),
          ]),
          textNode('t13_marriage_hard', '这一路里最不容易的一段，是什么？'),
          textNode('t13_marriage_weight', '现在回头看，这段关系在您一生里最重要的分量是什么？')
        )),
        option('partner_influence', '伴侣对我后来的人生方向影响很大', seq(
          singleNode('t13_partner_area', '这种影响更接近哪方面？', [
            option('work', '工作和谋生'),
            option('family', '家庭安排'),
            option('mind', '看事情的方式'),
            option('place', '去留与定居'),
            option('support', '困难时互相撑住'),
          ]),
          textNode('t13_partner_scene', '有没有一件事最能说明这种影响？'),
          textNode('t13_partner_now', '现在您会怎么说这份影响，是托住、改变，还是陪着走过？'),
          textNode('t13_partner_if_not', '如果没有这份影响，后来的人生会差很多吗？')
        )),
        option('duty_first', '很多时候，是家庭责任先放在前头', seq(
          singleNode('t13_duty_type', '最先压到肩上的，主要是哪种责任？', [
            option('raising', '养育孩子'),
            option('elders', '照顾长辈'),
            option('money', '撑起家用'),
            option('relationship', '维系一家人'),
            option('mixed', '几头一起'),
          ]),
          textNode('t13_duty_choice', '为了顾住这头，您放下过、改过什么？'),
          textNode('t13_duty_self', '这份责任把您变成了怎样的人？')
        )),
        option('defer', '这题我想轻一点，或者后面再说', seq(
          textNode('t13_defer_note', '好，这里我先轻轻记一笔，后面如果您愿意，我们再回来说。', {
            required: false,
            inputKind: 'short',
            maxLength: 100,
            placeholder: '比如：这段先略过，或只记一句。',
          })
        )),
      ],
    },
    {
      id: 't14',
      title: '子女、徒弟、晚辈',
      description: '兼容普通家庭长辈和首批非遗传承人。',
      icon: '传',
      phase: 'present',
      content: '说到晚辈，您更想先从哪一头聊起？',
      hint: '可以是子女，也可以是徒弟、学生、被您带过的人。没有或不想展开也没关系。',
      answerMode: 'single',
      required: true,
      branchDepthLimits: { children: 5, apprentices: 5, both: 6, none_or_defer: 2 },
      options: [
        option('children', '先说子女、家里晚辈', seq(
          singleNode('t14_children_role', '在子女晚辈面前，您更像哪一种长辈？', [
            option('strict', '要求比较严'),
            option('supportive', '背后支持'),
            option('quiet', '话不多但心里惦记'),
            option('practical', '教他们过日子'),
            option('mixed', '几种都有'),
          ]),
          multiNode('t14_children_value', '这些年，您最看重他们哪些方面？', [
            option('health', '平安健康'),
            option('work', '能立住'),
            option('character', '做人做事'),
            option('family', '一家人和气'),
            option('independent', '能自己拿主意'),
          ]),
          textNode('t14_children_worry', '如果还有点放不下，通常是哪一头？'),
          textNode('t14_children_message', '最想留给他们的一句话或一种做法，会是什么？')
        )),
        option('apprentices', '更想说徒弟、学生、跟着学的人', seq(
          textNode('t14_apprentices_start', '最早带人、教人，是从什么时候开始的？', { inputKind: 'short', maxLength: 80, required: false }),
          singleNode('t14_apprentices_way', '您更接近哪一种带法？', [
            option('strict', '要求比较严'),
            option('patient', '慢慢带着走'),
            option('practice', '边做边教'),
            option('watch', '让他先看再上手'),
            option('mixed', '看人来带'),
          ]),
          multiNode('t14_apprentices_hard', '带徒弟/学生最难的是哪些？', [
            option('patience', '耐心'),
            option('foundation', '基本功'),
            option('attitude', '态度'),
            option('inherit', '能不能接住精神'),
            option('life', '各人生活压力不同'),
          ]),
          textNode('t14_apprentices_scene', '有没有一个教人的场景，让您觉得这个人真学进去了，或还差一口气？'),
          textNode('t14_apprentices_legacy', '如果有人把您的东西接过去，您最希望他接住的到底是什么？')
        )),
        option('both', '子女和徒弟/学生，两头都想说', seq(
          singleNode('t14_both_first', '如果先开一头，您想先从哪边说？', [
            option('children', '先说子女'),
            option('apprentices', '先说徒弟/学生'),
          ]),
          multiNode('t14_both_common', '这两头放在一起，您最想传下去的有哪些共同点？', [
            option('character', '做人'),
            option('skill', '本事'),
            option('attitude', '态度'),
            option('family', '顾家和责任'),
            option('independence', '自己立得住'),
          ]),
          textNode('t14_both_difference', '真正带起来时，对子女和对徒弟，最大的不同是什么？'),
          textNode('t14_both_unsettled', '现在这两头里，哪一头最让您放心，哪一头还放不下？'),
          textNode('t14_both_legacy', '以后别人记住您时，您更希望被记住“养成了人”，还是“教下了东西”？')
        )),
        option('none_or_defer', '这题先轻一点，或者不展开', seq(
          textNode('t14_defer_note', '好，这里我们先轻轻放下。后面您想说时，我再帮您接回来。', {
            required: false,
            inputKind: 'short',
            maxLength: 100,
            placeholder: '可以留空，比如：这题先放一放。',
          })
        )),
      ],
    },
    {
      id: 't15',
      title: '回头看当年的自己',
      description: '进入回望，但不逼老人下结论。',
      icon: '望',
      phase: 'present',
      content: '现在回头看当年的自己，哪一种说法更接近您心里的感觉？',
      hint: '不用说得很圆满，真实一点就很好。',
      answerMode: 'single',
      required: true,
      branchDepthLimits: { agree: 4, regret_but_ok: 5, would_change: 5, hard_to_say: 3 },
      options: [
        option('agree', '大体认同当年的选择', seq(
          singleNode('t15_agree_part', '最让您认同的是哪一块？', [
            option('work', '走的路'),
            option('family', '对家的承担'),
            option('character', '做人方式'),
            option('endure', '当年的坚持'),
            option('choice', '某个关键选择'),
          ]),
          textNode('t15_agree_proof', '哪件事最能说明您为什么认同当年的自己？'),
          textNode('t15_agree_words', '如果现在对当年的自己说一句话，您会说什么？')
        )),
        option('regret_but_ok', '也有遗憾，但不后悔', seq(
          singleNode('t15_regret_kind', '这份遗憾更接近哪一类？', [
            option('person', '某个人'),
            option('chance', '错过的机会'),
            option('family', '家里的亏欠'),
            option('self', '对自己的亏欠'),
            option('time', '时间过去了'),
          ]),
          textNode('t15_regret_why_ok', '可您为什么又说“不后悔”？'),
          textNode('t15_regret_price', '那份代价，后来是怎么一点点消化掉的？'),
          textNode('t15_regret_now', '现在再说这件事，心里更像放下了，还是学会带着它过？')
        )),
        option('would_change', '如果能重来，有一两处会改一点', seq(
          textNode('t15_change_what', '最想改动的一处，会是什么？'),
          singleNode('t15_change_reason', '想改它，主要是因为什么？', [
            option('less_hard', '想少吃一点苦'),
            option('person', '想更好对某个人'),
            option('chance', '想抓住机会'),
            option('self', '想更照顾自己'),
            option('path', '想换一种走法'),
          ]),
          textNode('t15_change_result', '如果真改了，后来的日子会更好，还是只是变成另一种难？'),
          textNode('t15_change_now', '今天能这样平静回看，对您来说说明了什么？')
        )),
        option('hard_to_say', '一时说不上来', seq(
          multiNode('t15_hard_to_say_image', '如果不下结论，当年的自己更像哪些样子？', [
            option('young', '年轻气盛'),
            option('hardworking', '很能吃苦'),
            option('confused', '也迷糊'),
            option('responsible', '早早担事'),
            option('ordinary', '就是普通人过日子'),
          ]),
          textNode('t15_hard_to_say_now', '现在的您，最不像当年的哪一点？')
        )),
      ],
    },
    {
      id: 't16',
      title: '一生最值、最放不下',
      description: '重题轻问，允许避开。',
      icon: '心',
      phase: 'present',
      content: '如果把这一生往一起拢一拢，您更愿意先从哪一头说？',
      hint: '这题比较重，我们不盘问。愿意说到哪里，就停在哪里。',
      answerMode: 'single',
      required: true,
      branchDepthLimits: { worthwhile: 4, cannot_let_go: 4, unfinished: 3, defer: 1 },
      options: [
        option('worthwhile', '先说最值得的那一部分', seq(
          singleNode('t16_worth_kind', '最值得的，更接近哪一种？', [
            option('family', '家里人'),
            option('work', '做成的事'),
            option('skill', '一门本事'),
            option('character', '做人方式'),
            option('survive', '把日子过下来了'),
          ]),
          textNode('t16_worth_scene', '如果只挑一件事或一段日子来代表“值得”，您会挑什么？'),
          textNode('t16_worth_why', '它为什么在您心里占这么重？')
        )),
        option('cannot_let_go', '更想说最放不下的人或事', seq(
          singleNode('t16_letgo_type', '这份放不下，更接近什么？', [
            option('person', '一个人'),
            option('family', '家里一件事'),
            option('regret', '一份遗憾'),
            option('promise', '一个没完成的心愿'),
            option('place', '某个地方'),
          ]),
          textNode('t16_letgo_light', '如果只用很轻的方式记一笔，它为什么一直留在心里？'),
          textNode('t16_letgo_now', '现在和它相处，您更像是在守着它，还是慢慢放它过去？')
        )),
        option('unfinished', '还有一点遗憾，或一直没了结', seq(
          textNode('t16_unfinished_what', '如果只说一句，那件没了结的事是什么？', { required: false }),
          textNode('t16_unfinished_meaning', '今天还能把它说出来，对您来说意味着什么？')
        )),
        option('defer', '这题我先轻轻带过', seq(
          textNode('t16_defer_note', '好，这题我们先不往重处走。您可以留一句很短的提示，也可以空着。', {
            required: false,
            inputKind: 'short',
            maxLength: 100,
            placeholder: '可以留空，比如：先轻轻带过。',
          })
        )),
      ],
    },
    {
      id: 't17',
      title: '想留给后人的是什么',
      description: '从回望走向留下。',
      icon: '留',
      phase: 'blessing',
      content: '如果让后人从您这一生里带走一点东西，您最想留下哪一种？',
      hint: '可以是一句话、一种做事方式，也可以是一门经验和手艺。',
      answerMode: 'single',
      required: true,
      branchDepthLimits: { words: 4, way_of_doing: 4, skill_or_experience: 5, both: 5 },
      options: [
        option('words', '留一句话、一种提醒', seq(
          textNode('t17_words_what', '这句话如果说得最简单，会是什么？'),
          singleNode('t17_words_to_whom', '您最想把它留给谁？', [
            option('family', '家里人'),
            option('young', '年轻人'),
            option('apprentices', '徒弟/学生'),
            option('everyone', '后来看到这段故事的人'),
          ]),
          textNode('t17_words_why', '为什么这句话是您最想留下的？')
        )),
        option('way_of_doing', '留一种做事、做人的方式', seq(
          multiNode('t17_way_parts', '这种方式里，最重要的是哪些？', [
            option('honest', '实在'),
            option('patient', '耐心'),
            option('responsible', '有担当'),
            option('craftsmanship', '把事做好'),
            option('kind', '对人厚道'),
          ]),
          textNode('t17_way_source', '您觉得自己是在哪些年里，把这套做法慢慢熬出来的？'),
          textNode('t17_way_future', '如果后来的人真记住这一点，您希望他们怎么用？')
        )),
        option('skill_or_experience', '留一门手艺、经验，或一套门道', seq(
          textNode('t17_skill_core', '如果只留最核心的一点，它是什么？'),
          singleNode('t17_skill_form', '您更希望它怎么留下来？', [
            option('people', '留在人身上'),
            option('words', '留成文字经验'),
            option('works', '留在作品或做法里'),
            option('family', '留在家里规矩里'),
            option('mixed', '几种都要一点'),
          ]),
          textNode('t17_skill_hard', '您最担心后来的人接不住的是哪一块？'),
          textNode('t17_skill_hope', '如果真有人接住了，您最希望他接住的到底是什么？')
        )),
        option('both', '既想留给家里人，也想留给更大一点的人群', seq(
          textNode('t17_both_family', '如果先说家里人，您最想留给他们哪一点？'),
          textNode('t17_both_public', '如果放大一点，您又最想留给后来的人什么？'),
          multiNode('t17_both_difference', '这两种“留下”，在您心里主要差在哪？', [
            option('closeness', '亲疏不同'),
            option('detail', '家里能说细，外面只能说大意'),
            option('responsibility', '责任不同'),
            option('same_root', '其实根是一样的'),
          ]),
          textNode('t17_both_now', '如果以后别人记住您，您最希望别人记住您留下了什么？')
        )),
      ],
    },
    {
      id: 't18',
      title: '还有哪段不记会可惜',
      description: '最后补遗，兜底但不拖长。',
      icon: '补',
      phase: 'blessing',
      content: '最后我想给您留一个口子。还有哪一段，现在不记以后会觉得可惜？',
      hint: '可以补一件事、一个人、一段一直没机会说的话；也可以今天先到这里。',
      answerMode: 'single',
      required: true,
      branchDepthLimits: { single_event: 4, important_person: 4, unsaid_words: 5, stop_here: 1 },
      options: [
        option('single_event', '还有一件事，现在不记以后会可惜', seq(
          textNode('t18_event_name', '那件事，您愿意先用一句最简单的话记下来吗？', { inputKind: 'short', maxLength: 120 }),
          singleNode('t18_event_kind', '它更像哪一种事？', [
            option('warm', '温暖的事'),
            option('hard', '艰难的事'),
            option('turning', '转折的事'),
            option('ordinary', '普通但舍不得丢的事'),
            option('regret', '带点遗憾的事'),
          ]),
          textNode('t18_event_why', '它为什么一直留在您心里，觉得该记一笔？'),
          textNode('t18_event_now', '今天把它说出来，像是补了一笔、放下一点，还是终于没让它丢掉？')
        )),
        option('important_person', '还有一个重要的人，想再记一笔', seq(
          textNode('t18_person_call', '那个人，您想先怎么称呼他/她？', { inputKind: 'short', maxLength: 80 }),
          multiNode('t18_person_weight', '这个人重要，主要因为哪些？', [
            option('raised', '照看/养育过您'),
            option('helped', '帮过您'),
            option('taught', '教过您'),
            option('loved', '彼此牵挂'),
            option('unfinished', '有话没说完'),
          ]),
          textNode('t18_person_scene', '如果只为他/她留一个画面，您会留哪一个？'),
          textNode('t18_person_line', '如果只为他/她留一句话，您最想留下哪一句？')
        )),
        option('unsaid_words', '还有一段一直没机会好好说的话', seq(
          singleNode('t18_unsaid_to_type', '这段话最想对谁说？', [
            option('family', '家里人'),
            option('partner', '伴侣'),
            option('friend', '朋友/熟人'),
            option('apprentice', '徒弟/学生/晚辈'),
            option('self', '对当年的自己'),
          ]),
          textNode('t18_unsaid_core', '这段话最核心的一句，会是什么？'),
          textNode('t18_unsaid_hold', '这些年为什么一直没机会好好说？'),
          textNode('t18_unsaid_now', '今天能把它说出来，对您来说更像补上了什么？')
        )),
        option('stop_here', '今天先到这儿，已经差不多了', seq(
          textNode('t18_stop_here_saved', '好，今天先到这里。前面说过的内容已经保存好了，等您有空回来，我们还可以从这里继续补。', {
            required: false,
            inputKind: 'short',
            maxLength: 80,
            placeholder: '可以留空，不用再补。',
          })
        )),
      ],
    },
  ];
}

void createPostQ1Questions;

/* Legacy post-q1 questionnaire rebuild retired by the version 30
   questionnaire-experience flow below. Keep this block as historical
   reference only; do not execute it during module initialization.
memoirQuestionnaire.version = 25;
memoirQuestionnaire.questions = [
  memoirQuestionnaire.questions[0],
  ...createPostQ1Questions(),
];

const q2 = memoirQuestionnaire.questions.find(question => question.id === 't2');
const q2SamePlace = q2?.options?.find(optionItem => optionItem.value === 'same_place');
const q2SamePlaceFollowUps = q2SamePlace?.followUpQuestions || [];
const q2CaregiverQuestion = q2SamePlaceFollowUps.find(question => question.id === 't2_same_place_caregiver');
const q2CaregiverImpression = q2SamePlaceFollowUps.find(question => question.id === 't2_same_place_caregiver_impression');
const q2OneScene = q2SamePlaceFollowUps.find(question => question.id === 't2_same_place_one_scene');

if (q2CaregiverQuestion) {
  q2CaregiverQuestion.content = '小时候照看您、把您带在身边的，主要是哪一头的人？';
}
if (q2CaregiverImpression) {
  q2CaregiverImpression.content = '想到这些照看您的人，下面哪些印象更贴近他们？';
  q2CaregiverImpression.hint = '如果是父母或几个人一起带大您，就按整体感觉先选几项，不用硬分成某一个人。';
}
if (q2OneScene) {
  q2OneScene.content = '如果愿意，只留一个很小的画面就好：小时候他们是怎么照看、提醒或管着您的？';
  q2OneScene.required = false;
  q2OneScene.placeholder = '可以留空。想起来的话，写一个小画面就好。';
}

const q3 = memoirQuestionnaire.questions.find(question => question.id === 't3');
if (q3) {
  q3.content = '我们再轻轻看一眼后来。您和家乡这些年的关系，更像下面哪一种？';
  q3.hint = '这题我们还是要记一笔，因为它会帮后面的人生路接上来；不用讲长，先选一个最贴近的就行。';
}

function polishPostQ1Questions(): void {
  memoirQuestionnaire.version = 26;

  const publicDescriptions: Record<string, string> = {
    t2: '先把出生、成长和心里的家乡轻轻放出来。',
    t3: '看看后来这些年，您和家乡之间还连着怎样的线。',
    t4: '先从眼前的日子说起，让故事有一个现在的落脚点。',
    t5: '从影响过您的人开始，慢慢接到后来的人生方向。',
    t6: '找到真正走上这条路的起点。',
    t7: '聊聊那时候靠什么把日子撑住、立住。',
    t8: '轻轻记下路上最难的一关，愿意说多少就说多少。',
    t9: '记下关键时候帮过您、拦过您，或让您变坚强的人。',
    t10: '找出把人生带到另一个阶段的那一步。',
    t11: '留下一件您心里最有分量的事。',
    t12: '看看这条路后来怎样变，您又怎样跟着变。',
    t13: '成家、伴侣和家庭角色，愿意说到哪里就说到哪里。',
    t14: '说说子女、徒弟、学生，或被您影响过的晚辈。',
    t15: '回头看看当年的自己，不急着下结论。',
    t16: '轻轻拢一拢这一生最值、最放不下的部分。',
    t17: '想一想，最希望后人从您这里带走什么。',
    t18: '最后留一个口子，把还舍不得漏掉的人和事补上。',
  };

  for (const question of memoirQuestionnaire.questions.slice(1)) {
    question.required = false;
    question.canSkip = false;
    question.description = publicDescriptions[question.id] || question.description;
    question.hint = question.hint
      ? `${question.hint} 不想展开也没关系，先选一个贴近的就好。`
      : '这题我们先轻轻记一笔；不想展开也没关系，先选一个贴近的就好。';

    walkMemoirNode(question, node => {
      if (node.answerMode === 'text' && node.inputKind !== 'short') {
        node.placeholder = node.placeholder || '想到多少说多少，不用一次说完整。';
      }
    });
  }

  const [q2Node, q3Node, q4Node, q5Node, q6Node, q7Node, q8Node, q9Node, q10Node, q11Node, q12Node, q13Node, q14Node, q15Node, q16Node, q17Node, q18Node] = [
    't2', 't3', 't4', 't5', 't6', 't7', 't8', 't9', 't10', 't11', 't12', 't13', 't14', 't15', 't16', 't17', 't18',
  ].map(id => memoirQuestionnaire.questions.find(question => question.id === id));

  if (q2Node) {
    q2Node.content = '我们从来处慢慢说。出生地、长大的地方和心里认定的家乡，哪一种更贴近您？';
    setNodeContent(q2Node, 't2_same_place_name', '这个地方，您平时最习惯怎么叫它？', {
      inputKind: 'short',
      maxLength: 60,
      placeholder: '比如某个村、镇、县城，或家里人的叫法。',
    });
    setNodeContent(q2Node, 't2_same_place_first_image', '一提到那里，您先想到的是哪些画面？先点几个就好。');
    setNodeContent(q2Node, 't2_same_place_caregiver', '小时候常把您带在身边、照看您的人，主要是哪一头？');
    setNodeContent(q2Node, 't2_same_place_caregiver_impression', '想到他们，哪些印象更贴近？不用分得太细，按整体感觉选。');
    setNodeContent(q2Node, 't2_same_place_one_scene', '如果愿意，留一个小画面就好：小时候他们是怎么照看、提醒或管着您的？', {
      required: false,
      canSkip: true,
      placeholder: '可以留空。想起来一个画面再写就好。',
    });
    setNodeContent(q2Node, 't2_birth_place_name', '出生的地方，您愿意怎么称呼它？', { inputKind: 'short', maxLength: 60 });
    setNodeContent(q2Node, 't2_grow_place_name', '后来真正长起来、最有家乡感的地方，又是哪里？', { inputKind: 'short', maxLength: 60 });
    setNodeContent(q2Node, 't2_different_place_reason', '这两个地方不一样，大概是因为什么？记不清也可以选“记不太清”。');
    setNodeContent(q2Node, 't2_different_place_belonging', '说到“像家”的感觉，更多落在哪些地方？');
    setNodeContent(q2Node, 't2_different_place_caregiver', '那段变化里，谁最让您觉得有人托着您？');
    setNodeContent(q2Node, 't2_different_place_scene', '如果只留一个画面，您更想留离开、到达，还是慢慢适应的某一天？', {
      required: false,
      canSkip: true,
    });
    setNodeContent(q2Node, 't2_moved_often_one_place', '我们先不急着定“家乡”。您愿意挑一个最有画面的地方，说一点点吗？', {
      required: false,
      canSkip: true,
    });
    setNodeContent(q2Node, 't2_moved_often_caregiver', '在那个地方，谁最常照看、提醒或管着您？', {
      inputKind: 'short',
      maxLength: 80,
      required: false,
      canSkip: true,
      placeholder: '可以留空，也可以写父亲、奶奶、邻居婶子这类称呼。',
    });
  }

  if (q3Node) {
    q3Node.content = '后来这些年，您和家乡之间的关系，更像下面哪一种？';
    q3Node.hint = '这题要轻轻记一笔，因为它会把后面的人生路接上；不用讲长，不想展开也可以。';
    setNodeContent(q3Node, 't3_return_scene', '有没有一次回去的画面，让您一下子感觉“我又回来了”？', { required: false, canSkip: true });
    setNodeContent(q3Node, 't3_return_meaning', '现在看，那片地方对您更像根、牵挂，还是一段已经走过的路？', { required: false, canSkip: true });
    setNodeContent(q3Node, 't3_local_one_change', '如果只挑一处变化记下来，哪一处最能代表这些年？', { required: false, canSkip: true });
    setNodeContent(q3Node, 't3_local_self', '地方变了这么多，您觉得自己哪一点一直没变？', { required: false, canSkip: true });
    setNodeContent(q3Node, 't3_elsewhere_scene', '有没有一刻让您觉得：我真的在外地安顿下来了？', { required: false, canSkip: true });
    setNodeContent(q3Node, 't3_elsewhere_now', '现在回头看，老家和外地这两头，分别给了您什么？', { required: false, canSkip: true });
  }

  if (q4Node) {
    q4Node.content = '我们先落到眼前。您现在的日子，更接近哪一种状态？';
    setNodeContent(q4Node, 't4_retired_place', '您现在主要住在哪里？简单记一下就好。', { inputKind: 'short', maxLength: 60 });
    setNodeContent(q4Node, 't4_retired_scene', '现在的日子里，有没有一个小场景最能代表您眼下的状态？', { required: false, canSkip: true });
    setNodeContent(q4Node, 't4_working_what', '您现在还在做的这件事，怎么称呼最准确？', { inputKind: 'short', maxLength: 80 });
    setNodeContent(q4Node, 't4_working_reason', '是什么让您到现在还愿意继续做？', { required: false, canSkip: true });
    setNodeContent(q4Node, 't4_family_care_day', '平常照顾家里的一天，大概从哪件事开始？', { required: false, canSkip: true });
    setNodeContent(q4Node, 't4_social_gain', '做这些事以后，您觉得自己哪一点被重新打开了？', { required: false, canSkip: true });
    setNodeContent(q4Node, 't4_mixed_day', '如果用普通的一天来写现在的您，这一天会从哪里开始？', { required: false, canSkip: true });
  }

  if (q5Node) {
    q5Node.content = '前面说到人和地方。再想一想，谁或哪类人，对您后来的人生方向影响最深？';
    setNodeContent(q5Node, 't5_family_one_sentence', '他/她有没有一句话、一个做法，您到现在还记得？', { required: false, canSkip: true });
    setNodeContent(q5Node, 't5_family_turning', '后来哪一步最能说明：这份影响真的改变了您？', { required: false, canSkip: true });
    setNodeContent(q5Node, 't5_teacher_name', '这位老师、师傅或前辈，您想怎么称呼他/她？', { inputKind: 'short', maxLength: 80, required: false, canSkip: true });
    setNodeContent(q5Node, 't5_teacher_sentence', '有没有一句话或一件小事，让您一直记到现在？', { required: false, canSkip: true });
    setNodeContent(q5Node, 't5_friend_moment', '如果只讲一个最典型的时刻，您会讲哪一个？', { required: false, canSkip: true });
    setNodeContent(q5Node, 't5_many_key_stage', '如果非要挑一个阶段，哪一阵子最明显地把您往今天推过来？', { required: false, canSkip: true });
  }

  if (q6Node) {
    q6Node.content = '如果说真正开始走上一条自己的路，您最先想到的是哪一种起点？';
    q6Node.hint = '这里是人生主线的开头。先选起点，后面我陪您把人、事、场景慢慢问出来；不想展开也可以先往后走。';
    [
      't6_career_scene', 't6_career_hard', 't6_career_hold',
      't6_business_scene', 't6_business_stick',
      't6_craft_first_job', 't6_craft_hard', 't6_craft_hold',
      't6_pushed_feeling', 't6_pushed_turn',
    ].forEach(id => setNodeContent(q6Node, id, findMemoirNode(q6Node, id)?.content || '', { required: false, canSkip: true }));
  }

  if (q7Node) {
    q7Node.content = '那段刚走上路的日子里，您主要靠什么把生活慢慢立住？';
    [
      't7_skill_best', 't7_skill_hold', 't7_family_hardest', 't7_family_pride',
      't7_side_job_day', 't7_side_job_feeling', 't7_patchwork_key', 't7_patchwork_judgement',
    ].forEach(id => setNodeContent(q7Node, id, findMemoirNode(q7Node, id)?.content || '', { required: false, canSkip: true }));
  }

  if (q8Node) {
    q8Node.content = '如果只挑一关来讲，这条路上最难熬、最难过的一关，更接近哪一种？';
    q8Node.hint = '这题比较重，愿意说多少就说多少；不想细说，我们就轻轻放下。';
    [
      't8_skill_try', 't8_skill_help', 't8_skill_after',
      't8_money_hard', 't8_money_after',
      't8_family_hard', 't8_family_after',
      't8_health_hard', 't8_health_after',
    ].forEach(id => setNodeContent(q8Node, id, findMemoirNode(q8Node, id)?.content || '', { required: false, canSkip: true }));
    setNodeContent(q8Node, 't8_defer_close', '好，这一关我们先不往里问。您可以留一句很轻的提示，也可以空着。', {
      required: false,
      canSkip: true,
      inputKind: 'short',
      maxLength: 100,
      placeholder: '可以留空。比如：这段先不写细，或以后再说。',
    });
  }

  if (q9Node) {
    q9Node.content = '关键时候，谁帮过您，或者谁让您这条路更难走？';
    [
      't9_helper_who', 't9_helper_what', 't9_helper_before_after', 't9_helper_now',
      't9_blocker_who', 't9_blocker_after',
      't9_self_only_when', 't9_self_only_way', 't9_self_only_now',
      't9_many_people_key', 't9_many_people_judgement',
    ].forEach(id => setNodeContent(q9Node, id, findMemoirNode(q9Node, id)?.content || '', { required: false, canSkip: true }));
    setNodeContent(q9Node, 't9_helper_who', '那个人，您想先怎么称呼他或她？', { inputKind: 'short', maxLength: 80, required: false, canSkip: true });
  }

  if (q10Node) {
    q10Node.content = '如果挑一个转折点，哪一步最像把您带到了人生另一个阶段？';
    [
      't10_move_scene', 't10_move_now', 't10_change_scene', 't10_change_result',
      't10_marriage_scene', 't10_marriage_now', 't10_era_scene', 't10_era_self',
    ].forEach(id => setNodeContent(q10Node, id, findMemoirNode(q10Node, id)?.content || '', { required: false, canSkip: true }));
  }

  if (q11Node) {
    q11Node.content = '一路走到这里，如果只先记一件最有分量的事，您想从哪一种讲起？';
    [
      't11_work_scene', 't11_work_now', 't11_role_how', 't11_role_seen',
      't11_decision_scene', 't11_decision_after', 't11_unforgettable_image', 't11_unforgettable_now',
    ].forEach(id => setNodeContent(q11Node, id, findMemoirNode(q11Node, id)?.content || '', { required: false, canSkip: true }));
  }

  if (q12Node) {
    q12Node.content = '走到后来，您觉得变化最大的，是哪一块？';
    [
      't12_line_when', 't12_line_keep', 't12_line_now',
      't12_market_loss_gain', 't12_market_self',
      't12_family_duty_adjust', 't12_family_duty_now',
      't12_retired_reset_pick', 't12_retired_reset_now',
      't12_hard_to_say_one', 't12_hard_to_say_now',
    ].forEach(id => setNodeContent(q12Node, id, findMemoirNode(q12Node, id)?.content || '', { required: false, canSkip: true }));
  }

  if (q13Node) {
    q13Node.content = '如果从成家、伴侣和家庭角色说起，您更愿意先聊哪一头？';
    q13Node.hint = '这题不硬追。愿意说我们就慢慢说，不愿意展开也可以先轻轻放下。';
    [
      't13_marriage_hard', 't13_marriage_weight', 't13_partner_scene',
      't13_partner_now', 't13_partner_if_not', 't13_duty_choice', 't13_duty_self',
    ].forEach(id => setNodeContent(q13Node, id, findMemoirNode(q13Node, id)?.content || '', { required: false, canSkip: true }));
    setNodeContent(q13Node, 't13_defer_note', '好，这里我先轻轻记一笔。后面如果您愿意，我们再回来。', {
      required: false,
      canSkip: true,
      inputKind: 'short',
      maxLength: 100,
      placeholder: '可以留空，比如：这段先略过，或只记一句。',
    });
  }

  if (q14Node) {
    q14Node.content = '说到晚辈，您更想先从哪一头聊起？';
    [
      't14_children_worry', 't14_children_message', 't14_apprentices_scene',
      't14_apprentices_legacy', 't14_both_difference', 't14_both_unsettled', 't14_both_legacy',
    ].forEach(id => setNodeContent(q14Node, id, findMemoirNode(q14Node, id)?.content || '', { required: false, canSkip: true }));
    setNodeContent(q14Node, 't14_defer_note', '好，这里我们先轻轻放下。后面您想说时，我再帮您接回来。', {
      required: false,
      canSkip: true,
      inputKind: 'short',
      maxLength: 100,
      placeholder: '可以留空，比如：这题先放一放。',
    });
  }

  if (q15Node) {
    q15Node.content = '现在回头看当年的自己，哪一种说法更接近您心里的感觉？';
    [
      't15_agree_proof', 't15_agree_words', 't15_regret_why_ok',
      't15_regret_price', 't15_regret_now', 't15_change_what', 't15_change_result',
      't15_change_now', 't15_hard_to_say_now',
    ].forEach(id => setNodeContent(q15Node, id, findMemoirNode(q15Node, id)?.content || '', { required: false, canSkip: true }));
  }

  if (q16Node) {
    q16Node.content = '如果把这一生往一起拢一拢，您更愿意先从哪一头说？';
    q16Node.hint = '这题比较重，我们不盘问。愿意说到哪里，就停在哪里。';
    [
      't16_worth_scene', 't16_worth_why',
      't16_letgo_light', 't16_letgo_now',
      't16_unfinished_what', 't16_unfinished_meaning',
    ].forEach(id => setNodeContent(q16Node, id, findMemoirNode(q16Node, id)?.content || '', { required: false, canSkip: true }));
    setNodeContent(q16Node, 't16_defer_note', '好，这题我们先不往重处走。您可以留一句很短的提示，也可以空着。', {
      required: false,
      canSkip: true,
      inputKind: 'short',
      maxLength: 100,
      placeholder: '可以留空，比如：先轻轻带过。',
    });
  }

  if (q17Node) {
    q17Node.content = '如果让后人从您这一生里带走一点东西，您最想留下哪一种？';
    [
      't17_words_what', 't17_words_why', 't17_way_source', 't17_way_future',
      't17_skill_core', 't17_skill_hard', 't17_skill_hope',
      't17_both_family', 't17_both_public', 't17_both_now',
    ].forEach(id => setNodeContent(q17Node, id, findMemoirNode(q17Node, id)?.content || '', { required: false, canSkip: true }));
  }

  if (q18Node) {
    q18Node.content = '最后我想给您留一个口子。还有哪一段，现在不记以后会觉得可惜？';
    q18Node.hint = '可以补一件事、一个人、一段一直没机会说的话；也可以今天先到这里。';
    [
      't18_event_name', 't18_event_why', 't18_event_now',
      't18_person_call', 't18_person_scene', 't18_person_line',
      't18_unsaid_core', 't18_unsaid_hold', 't18_unsaid_now',
    ].forEach(id => setNodeContent(q18Node, id, findMemoirNode(q18Node, id)?.content || '', { required: false, canSkip: true }));
    setNodeContent(q18Node, 't18_stop_here_saved', '好，今天先到这里。前面说过的内容已经保存好了，等您有空回来，我们还可以从这里继续补。', {
      required: false,
      canSkip: true,
      inputKind: 'short',
      maxLength: 80,
      placeholder: '可以留空，不用再补。',
    });
  }
}

polishPostQ1Questions();
*/

function softText(
  id: string,
  content: string,
  overrides: Partial<MemoirQuestionNode> = {}
): MemoirQuestionNode {
  return textNode(id, content, {
    inputKind: 'short',
    maxLength: 120,
    required: false,
    canSkip: true,
    placeholder: '可以留空。想起来一点，就写一点。',
    ...overrides,
  });
}

function softSingle(
  id: string,
  content: string,
  options: MemoirQuestionOption[],
  overrides: Partial<MemoirQuestionNode> = {}
): MemoirQuestionNode {
  return singleNode(id, content, options, {
    required: false,
    canSkip: true,
    ...overrides,
  });
}

function softMulti(
  id: string,
  content: string,
  options: MemoirQuestionOption[],
  overrides: Partial<MemoirQuestionNode> = {}
): MemoirQuestionNode {
  return multiNode(id, content, options, {
    required: false,
    canSkip: true,
    ...overrides,
  });
}

function createQuestionnaireExperienceQuestions(): MemoirRootQuestion[] {
  const rootBase = {
    required: false,
    canSkip: true,
  };

  return [
    {
      ...rootBase,
      id: 't2',
      title: '出生和家乡',
      description: '把出生地、成长地、心里的家乡，以及小时候照看您的人放出来。',
      icon: '乡',
      phase: 'opening',
      content: '我们从来处慢慢说。出生的地方、长大的地方，和心里认定的家乡，哪一种更像您的情况？',
      hint: '先点一个最贴近的就好。后面会轻轻问到小时候谁照看您，不想细说也没关系。',
      answerMode: 'single',
      branchDepthLimits: { same_place: 5, different_place: 6, moved_often: 4 },
      options: [
        option('same_place', '出生地和家乡差不多是一个地方', seq(
          softText('t2_same_place_name', '这个地方，您平时最习惯怎么叫它？', { maxLength: 60 }),
          softMulti('t2_same_place_first_image', '一提到那里，哪些画面最先冒出来？', [
            option('home', '老屋、院子、灶台'),
            option('fields', '田地、山水、路'),
            option('street', '街坊、集市、邻里'),
            option('food_language', '饭菜、口音、习惯'),
            option('craft_work', '手艺、活计、作坊'),
            option('people', '几个忘不了的人'),
            option('not_sure', '一时说不上来'),
          ]),
          softSingle('t2_same_place_caregiver', '小时候常把您带在身边、照看您的人，主要是哪一头？', [
            option('parents', '父母为主'),
            option('grandparents', '祖辈为主'),
            option('relatives_neighbors', '亲戚或邻里帮得多'),
            option('siblings', '兄姐也管得多'),
            option('mixed', '几个人一起照看'),
            option('not_clear', '记不太清了'),
          ]),
          softMulti('t2_same_place_caregiver_impression', '想到这些照看您的人，哪些印象更贴近？', otherRelativeImpressionOptions),
          softText('t2_same_place_one_scene', '如果只留一个小画面，小时候他们是怎么照看、提醒或管着您的？')
        )),
        option('different_place', '出生地和后来长大的地方不太一样', seq(
          softText('t2_birth_place_name', '出生的地方，您愿意怎么称呼它？', { maxLength: 60 }),
          softText('t2_grow_place_name', '后来真正长起来、最有家乡感的地方，又是哪里？', { maxLength: 60 }),
          softSingle('t2_different_place_reason', '这两个地方不一样，大概是因为什么？', [
            option('family_move', '家里搬迁或投亲'),
            option('parents_work', '父母工作或谋生安排'),
            option('study_growth', '读书、学本事或成长安排'),
            option('era', '时代和环境带着走'),
            option('not_clear', '记不太清具体原因'),
          ]),
          softMulti('t2_different_place_belonging', '说到“像家”的感觉，更多落在哪些地方？', [
            option('birth_place', '出生地有根'),
            option('grow_place', '长大的地方更亲'),
            option('people', '哪里有人，哪里像家'),
            option('food_language', '口音饭菜习惯最像家'),
            option('both', '两个地方都算'),
          ]),
          softSingle('t2_different_place_caregiver', '那段变化里，谁最让您觉得有人托着您？', [
            option('father', '父亲'),
            option('mother', '母亲'),
            option('grandparents', '祖辈'),
            option('relatives_neighbors', '亲戚或熟人'),
            option('self', '更多是自己慢慢适应'),
          ]),
          softText('t2_different_place_scene', '如果只留一个画面，您更想留离开、到达，还是慢慢适应的某一天？')
        )),
        option('moved_often', '搬过多次，或者一时说不清哪里最算家乡', seq(
          softMulti('t2_moved_often_places', '不急着定“家乡”。您记得比较深的地方有哪些？', [
            option('birth', '出生的地方'),
            option('childhood', '童年住过的地方'),
            option('school', '读书或学本事的地方'),
            option('work', '后来工作谋生的地方'),
            option('family', '成家后住过的地方'),
          ]),
          softSingle('t2_moved_often_anchor', '这些地方里，哪一种最像“把您养大”的力量？', [
            option('people', '人'),
            option('work', '做事和谋生'),
            option('hardship', '吃过的苦'),
            option('custom', '口音、饭菜、习惯'),
            option('not_sure', '现在还说不上来'),
          ]),
          softText('t2_moved_often_one_place', '您愿意先挑一个最有画面的地方，说一点点吗？'),
          softText('t2_moved_often_caregiver', '在那个地方，谁最常照看、提醒或管着您？', { maxLength: 80 })
        )),
      ],
    },
    {
      ...rootBase,
      id: 't3',
      title: '回乡和定居变化',
      description: '看看这些年，您和家乡之间还连着怎样的线。',
      icon: '归',
      phase: 'opening',
      content: '后来这些年，您和家乡之间的关系，更像下面哪一种？',
      hint: '这题只是帮回忆录接上“留下、离开、回望”这条线。先选一项就好。',
      answerMode: 'single',
      branchDepthLimits: { left_and_returned: 5, always_local: 4, settled_elsewhere: 5 },
      options: [
        option('left_and_returned', '离开过，后来又回去过或常常惦记', seq(
          softSingle('t3_left_reason', '当年离开，主要是被哪件事带出去的？', [
            option('study', '读书学本事'),
            option('work', '工作谋生'),
            option('marriage_family', '成家或亲人安排'),
            option('era', '时代和环境变化'),
            option('chance', '机缘巧合'),
          ]),
          softMulti('t3_return_feeling', '后来再回去，最明显的感觉是什么？', [
            option('familiar', '还是熟悉'),
            option('changed', '变化太大'),
            option('people_gone', '一些人不在了'),
            option('self_changed', '自己也变了'),
            option('mixed', '又亲又生'),
          ]),
          softText('t3_return_scene', '有没有一次回去的画面，让您一下子感觉“我又回来了”？'),
          softText('t3_return_meaning', '现在看，那片地方对您更像根、牵挂，还是一段已经走过的路？')
        )),
        option('always_local', '一直在本地，没真正离开太久', seq(
          softSingle('t3_local_position', '一直在本地这些年，您更像哪一种人？', [
            option('witness', '看着地方变化的人'),
            option('participant', '亲自参与变化的人'),
            option('caretaker', '守着家和人的人'),
            option('endurer', '被日子带着往前的人'),
          ]),
          softMulti('t3_local_change', '这些年本地变化最明显的是哪些？', [
            option('houses_roads', '房子和路'),
            option('people', '人情来往'),
            option('work', '谋生方式'),
            option('custom', '习惯和规矩'),
            option('young_people', '年轻人去留'),
          ]),
          softText('t3_local_one_change', '如果只挑一处变化记下来，哪一处最能代表这些年？'),
          softText('t3_local_self', '地方变了这么多，您觉得自己哪一点一直没变？')
        )),
        option('settled_elsewhere', '后来长期在外地安顿下来', seq(
          softText('t3_elsewhere_place', '后来主要安顿下来的地方，您怎么称呼它？', { maxLength: 60 }),
          softSingle('t3_elsewhere_start', '最初在外地站住脚，主要靠什么？', [
            option('work', '工作谋生'),
            option('family', '家人一起撑'),
            option('friends', '朋友熟人帮忙'),
            option('skill', '手艺或本事'),
            option('endure', '自己慢慢熬出来'),
          ]),
          softMulti('t3_elsewhere_missing', '离家久了，最容易想起老家的什么？', [
            option('people', '人'),
            option('food', '饭菜味道'),
            option('language', '口音和说话方式'),
            option('scene', '山水街巷'),
            option('festival', '年节规矩'),
          ]),
          softText('t3_elsewhere_scene', '有没有一刻让您觉得：我真的在外地安顿下来了？'),
          softText('t3_elsewhere_now', '现在回头看，老家和外地这两头，分别给了您什么？')
        )),
      ],
    },
    {
      ...rootBase,
      id: 't4',
      title: '现在住哪里、在做什么',
      description: '从眼前生活进入，让故事有一个现在的落脚点。',
      icon: '今',
      phase: 'opening',
      content: '我们先落到眼前。您现在住在哪里、日子主要放在哪些事上？',
      hint: '先从现在说，会比较稳。选一个最贴近的状态就行。',
      answerMode: 'single',
      branchDepthLimits: { retired: 6, still_working: 6, family_care: 5, social_learning: 5, mixed: 6 },
      options: [
        option('retired', '已经退休，日子比以前松一些', seq(
          softText('t4_retired_place', '您现在主要住在哪里？简单记一下就好。', { maxLength: 60 }),
          softMulti('t4_retired_day', '平常一天里，哪些事情占得比较多？', [
            option('exercise', '锻炼走动'),
            option('friends', '和老朋友来往'),
            option('hobbies', '自己的爱好'),
            option('family', '照顾家里'),
            option('quiet', '安安静静过日子'),
            option('familiar_work', '偶尔还做点熟悉的事'),
          ]),
          softSingle('t4_retired_feeling', '退休后，您更像是哪一种心情？', [
            option('resting', '终于能歇一歇'),
            option('empty', '一开始有点空'),
            option('still_useful', '还想继续发挥点作用'),
            option('new_stage', '像另一段新日子'),
          ]),
          softText('t4_retired_scene', '现在的日子里，有没有一个小场景最能代表您眼下的状态？'),
          softText('t4_retired_wish', '后面写到今天的您时，您希望别人先看到您的哪一面？')
        )),
        option('still_working', '还在工作、赚钱，或做熟悉的事', seq(
          softText('t4_working_what', '您现在还在做的这件事，怎么称呼最准确？', { maxLength: 80 }),
          softSingle('t4_working_way', '现在做这件事，更接近哪种节奏？', [
            option('regular', '比较固定'),
            option('flexible', '看情况做'),
            option('self_run', '自己安排张罗'),
            option('helping', '帮别人或帮家里'),
          ]),
          softMulti('t4_working_difference', '和年轻时相比，最不一样的是哪些？', [
            option('body', '体力不同了'),
            option('mind', '心态不同了'),
            option('market', '环境不同了'),
            option('skill', '手上更熟了'),
            option('people', '接触的人不同了'),
          ]),
          softText('t4_working_reason', '是什么让您到现在还愿意继续做？'),
          softText('t4_working_scene', '有没有一个最近的小事，能说明您现在还在怎样做事？')
        )),
        option('family_care', '主要在带孙辈、照顾家里', seq(
          softSingle('t4_family_care_role', '现在家里最常需要您照应的是哪一头？', [
            option('grandchildren', '孙辈/晚辈'),
            option('partner', '伴侣'),
            option('children', '子女家里'),
            option('household', '家务和日常安排'),
            option('mixed', '几头都要顾'),
          ]),
          softMulti('t4_family_care_feeling', '这份照顾里，哪些感受更贴近您？', [
            option('warm', '有温暖'),
            option('tired', '也会累'),
            option('needed', '觉得自己被需要'),
            option('limited', '自己的时间少了'),
            option('natural', '家里人就该互相照应'),
          ]),
          softText('t4_family_care_day', '平常照顾家里的一天，大概从哪件事开始？'),
          softText('t4_family_care_value', '这份家里的责任，最不容易也最值得的是什么？')
        )),
        option('social_learning', '在参加活动、学习、旅行，或做社会服务', seq(
          softMulti('t4_social_kinds', '这些年让您愿意走出去的事情主要有哪些？', [
            option('activity', '社区或朋友活动'),
            option('learning', '学习新东西'),
            option('travel', '走走看看'),
            option('service', '帮别人、做服务'),
            option('interest', '信念、兴趣或爱好'),
          ]),
          softSingle('t4_social_start', '最初是谁或什么事，把您带进这些活动里的？', [
            option('self', '自己想试试'),
            option('friends', '朋友带着'),
            option('family', '家人鼓励'),
            option('retired', '退休后自然开始'),
            option('chance', '偶然碰上'),
          ]),
          softText('t4_social_gain', '做这些事以后，您觉得自己哪一点被重新打开了？'),
          softText('t4_social_scene', '有没有一次活动、学习或出门的经历，让您现在还记得？')
        )),
        option('mixed', '几种都有，很难只归到一类', seq(
          softMulti('t4_mixed_parts', '如果拆开看，您现在的日子由哪些部分拼在一起？', [
            option('work', '做事/赚钱'),
            option('family', '顾家/带孩子'),
            option('social', '活动/学习'),
            option('health', '养身体'),
            option('quiet', '给自己留点清静'),
          ]),
          softSingle('t4_mixed_center', '这些里面，哪一块最像现在生活的中心？', [
            option('family', '家里'),
            option('self', '自己身体和心情'),
            option('work', '还在做的事'),
            option('balance', '几头平衡'),
          ]),
          softText('t4_mixed_day', '如果用普通的一天来写现在的您，这一天会从哪里开始？'),
          softText('t4_mixed_self', '现在这个阶段的您，和年轻时最大的不同是什么？'),
          softText('t4_mixed_later_link', '后面聊一生经历时，您希望我记住现在的您是哪种状态？')
        )),
      ],
    },
    {
      ...rootBase,
      id: 't5',
      title: '谁影响人生方向',
      description: '从影响过您的人开始，慢慢接到后来的人生方向。',
      icon: '引',
      phase: 'opening',
      content: '回头想想，谁或哪类人，对您后来的人生方向影响最深？',
      hint: '不一定是大人物。有时是一句提醒、一次安排，或者一段相处。',
      answerMode: 'single',
      branchDepthLimits: { family: 6, teacher: 5, friend: 5, many_factors: 5 },
      options: [
        option('family', '父母、家人或长辈影响最大', seq(
          softSingle('t5_family_who', '家里人里面，您最先想到谁？', [
            option('father', '父亲'),
            option('mother', '母亲'),
            option('grandparents', '祖辈'),
            option('siblings_relatives', '兄姐或亲戚'),
            option('whole_family', '不是一个人，是整个家'),
          ]),
          softMulti('t5_family_influence_kind', '这份影响更像哪几种？', [
            option('character', '做人做事'),
            option('work', '后来做什么'),
            option('where', '去哪里、留哪里'),
            option('skill', '学本事、进门路'),
            option('responsibility', '承担责任'),
          ]),
          softText('t5_family_one_sentence', '他/她有没有一句话、一个做法，您到现在还记得？'),
          softText('t5_family_turning', '后来哪一步最能说明：这份影响真的改变了您？'),
          softText('t5_family_now', '现在回头看，您更感激这份影响，还是也有一点复杂？')
        )),
        option('teacher', '老师、师傅、前辈或同学影响很大', seq(
          softText('t5_teacher_name', '这位老师、师傅或前辈，您想怎么称呼他/她？', { maxLength: 80 }),
          softSingle('t5_teacher_kind', '他/她主要是在什么地方影响了您？', [
            option('study', '读书学习'),
            option('skill', '手艺和本事'),
            option('vision', '眼界和想法'),
            option('discipline', '规矩和要求'),
            option('confidence', '给了信心'),
          ]),
          softText('t5_teacher_scene', '有没有一个小场景，最能说明他/她当时怎么带您、点您或要求您？'),
          softText('t5_teacher_after', '后来您身上哪一点，最像是从他/她那里留下来的？')
        )),
        option('friend', '朋友、熟人、伴侣或路上遇到的人推了一把', seq(
          softSingle('t5_friend_type', '这类人更接近哪一种关系？', [
            option('friend', '朋友熟人'),
            option('partner', '伴侣'),
            option('colleague', '同事搭档'),
            option('client', '主顾客户'),
            option('chance_person', '偶然遇到的人'),
          ]),
          softMulti('t5_friend_push', '他/她对您的推动，更像哪几种？', [
            option('job', '带来机会'),
            option('place', '带到新的地方'),
            option('mind', '改变想法'),
            option('support', '困难时撑了一把'),
            option('mirror', '让您看清自己'),
          ]),
          softText('t5_friend_moment', '如果只讲一个最典型的时刻，您会讲哪一个？'),
          softText('t5_friend_after', '这次相遇以后，您的路有什么变化？')
        )),
        option('many_factors', '不是一个人，是很多事推着走', seq(
          softMulti('t5_many_sources', '这些推动里，主要有哪些？', [
            option('family', '家里责任'),
            option('money', '经济压力'),
            option('era', '时代环境'),
            option('people', '身边遇到的人'),
            option('personality', '自己的性格'),
          ]),
          softSingle('t5_many_key_stage', '如果挑一个阶段，哪一阵子最明显地把您往今天带过来？', [
            option('childhood', '小时候'),
            option('youth', '年轻起步时'),
            option('middle', '中年承担时'),
            option('later', '年纪渐长以后'),
            option('all_along', '一路都是这样'),
          ]),
          softText('t5_many_one_scene', '那一阵子里，有没有一个场景最能说明“人是被日子带着走的”？'),
          softText('t5_many_today', '现在回头看，您觉得自己是被推着走，还是也走出了自己的主意？')
        )),
      ],
    },
    {
      ...rootBase,
      id: 't6',
      title: '第一次真正开始走这条路',
      description: '找到真正走上人生主线的起点。',
      icon: '起',
      phase: 'journey',
      content: '如果说真正开始走上一条自己的路，您最先想到的是哪一种起点？',
      hint: '先选起点，不急着讲成长篇。后面我会用小问题陪您把人、事、场景慢慢带出来。',
      answerMode: 'single',
      branchDepthLimits: { career_start: 6, business_start: 5, craft_start: 6, pushed_start: 5 },
      options: [
        option('career_start', '从一份工作、岗位或职业起点开始', seq(
          softText('t6_career_first_job', '那份最早把您带上路的工作，怎么称呼最合适？', { maxLength: 80 }),
          softSingle('t6_career_entry_way', '最初是怎么进去的？', [
            option('assigned', '分配或安排'),
            option('introduced', '有人介绍'),
            option('self_find', '自己找来的'),
            option('exam', '考试或选拔'),
            option('mixed', '几条路凑在一起'),
          ]),
          softMulti('t6_career_first_feeling', '刚开始时，最明显的感受有哪些？', [
            option('fresh', '新鲜'),
            option('nervous', '紧张'),
            option('hard', '很吃力'),
            option('hopeful', '有盼头'),
            option('no_choice', '没太多选择'),
          ]),
          softText('t6_career_first_scene', '有没有第一天、第一次做成，或第一次出错的画面，让您一直记得？'),
          softText('t6_career_learned', '那段起步最先教会您的，不是技术的话，会是什么？')
        )),
        option('business_start', '从做买卖、务农、谋生开始', seq(
          softText('t6_business_kind', '那时候主要靠什么谋生？', { maxLength: 80 }),
          softSingle('t6_business_reason', '最初做这件事，主要是为什么？', [
            option('feed_family', '先顾家吃饭'),
            option('learn_skill', '一边学一边做'),
            option('follow_family', '跟着家里一起做'),
            option('chance', '碰巧赶上了'),
            option('survive', '日子逼着往前走'),
          ]),
          softMulti('t6_business_hard_parts', '刚开始最难的是哪些？', [
            option('money', '本钱和收入'),
            option('people', '和人打交道'),
            option('body', '体力辛苦'),
            option('skill', '手上不熟'),
            option('uncertain', '不稳定'),
          ]),
          softText('t6_business_day', '那时候普通的一天，大概是怎么从早忙到晚的？'),
          softText('t6_business_stand', '后来从哪一刻开始，您觉得这条谋生路算是慢慢站住了？')
        )),
        option('craft_start', '从手艺、拜师、入行或学本事开始', seq(
          softSingle('t6_craft_entry', '最初入门，更接近哪一种？', [
            option('family', '家里带着入门'),
            option('master', '拜师学艺'),
            option('self', '自己摸索'),
            option('school', '学校或班上系统学'),
            option('workshop', '在单位/作坊里学出来'),
          ]),
          softText('t6_craft_master_or_place', '如果有师傅、前辈或一个学艺的地方，您愿意先怎么称呼他/它？', { maxLength: 80 }),
          softMulti('t6_craft_first_threshold', '刚入门时，最先卡住您的是哪些？', [
            option('hands', '手上功夫'),
            option('rules', '规矩门道'),
            option('patience', '耐心和熬劲'),
            option('materials', '材料工具'),
            option('recognition', '别人认不认可'),
          ]),
          softText('t6_craft_first_scene', '有没有一个学本事的画面，最能说明您那时怎么一点点入门？'),
          softText('t6_craft_become_own', '后来什么时候，您觉得这门本事开始真正变成自己的东西？')
        )),
        option('pushed_start', '是被安排、形势所迫，慢慢走上去的', seq(
          softSingle('t6_pushed_force', '当时把您推上去的，主要是哪一股力量？', [
            option('family', '家里安排'),
            option('economy', '日子要紧'),
            option('era', '外面形势变化'),
            option('duty', '责任落到身上'),
            option('mixed', '几件事一起压过来'),
          ]),
          softMulti('t6_pushed_mood', '刚被推着走的时候，心里更像哪些感觉？', [
            option('resigned', '认了'),
            option('afraid', '有点怕'),
            option('angry', '也有不甘'),
            option('practical', '先把日子过下去'),
            option('unclear', '当时也说不清'),
          ]),
          softText('t6_pushed_scene', '有没有一个瞬间，让您知道“这条路我得走下去了”？'),
          softText('t6_pushed_turn', '后来这条被推着走的路，有没有慢慢走出一点自己的选择？')
        )),
      ],
    },
    {
      ...rootBase,
      id: 't7',
      title: '那时候靠什么把日子立住',
      description: '聊聊靠什么把日子撑住、立住。',
      icon: '立',
      phase: 'journey',
      content: '那时候，您主要靠什么把生活慢慢立住？',
      hint: '可以是本事、工作、家里人，也可以是买卖零活一点点凑起来。',
      answerMode: 'single',
      branchDepthLimits: { skill_work: 5, family_support: 5, business_side_job: 5, patchwork: 4 },
      options: [
        option('skill_work', '主要靠一门本事、工作或固定活计', seq(
          softText('t7_skill_work_what', '最让您心里有底的，是哪门本事或哪份活？', { maxLength: 80 }),
          softSingle('t7_skill_work_stable', '它当时稳不稳？', [
            option('stable', '比较稳定'),
            option('seasonal', '忙闲不一样'),
            option('uncertain', '并不太稳'),
            option('improving', '后来慢慢稳了'),
          ]),
          softMulti('t7_skill_work_cost', '靠它立住日子，您付出的主要是什么？', [
            option('time', '时间'),
            option('body', '体力'),
            option('patience', '耐心'),
            option('face', '面子和委屈'),
            option('family_time', '陪家人的时间'),
          ]),
          softText('t7_skill_work_scene', '哪一件事最能说明，您是真的靠它把日子撑起来了？')
        )),
        option('family_support', '更多是一家人一起扛过来的', seq(
          softSingle('t7_family_who', '那时候家里谁和您一起扛得最多？', [
            option('partner', '伴侣'),
            option('parents', '父母'),
            option('siblings', '兄弟姐妹'),
            option('children', '子女也早早懂事'),
            option('whole_family', '一家人一起'),
          ]),
          softMulti('t7_family_division', '家里大概是怎么分担的？', [
            option('earn', '有人外头挣钱'),
            option('home', '有人顾家里'),
            option('borrow_save', '借、攒、省着过'),
            option('care', '照顾老人孩子'),
            option('mixed', '几头一起顶'),
          ]),
          softText('t7_family_hard_scene', '一家人一起扛的时候，哪一幕最不容易？'),
          softText('t7_family_pride', '现在回头看，您最想替家里人记下一句什么？')
        )),
        option('business_side_job', '靠买卖、副业、兼差，一点点拼起来', seq(
          softMulti('t7_side_job_kinds', '那时候做过哪些能换来日子的门路？', [
            option('trade', '买卖'),
            option('labor', '临时工/力气活'),
            option('craft', '手艺零活'),
            option('farming', '农活副业'),
            option('service', '帮人跑腿服务'),
          ]),
          softSingle('t7_side_job_key', '其中最关键的一块是什么？', [
            option('money', '最能挣钱'),
            option('stable', '最稳定'),
            option('people', '最靠人脉'),
            option('skill', '最靠手艺'),
            option('mixed', '说不清哪块最关键'),
          ]),
          softText('t7_side_job_day', '那样拼日子的一天，通常从什么事开始？'),
          softText('t7_side_job_after', '这段经历后来给您留下的本事，是什么？')
        )),
        option('patchwork', '东一段西一段，说不上靠哪一样', seq(
          softMulti('t7_patchwork_parts', '如果拆开看，哪些东西一起撑住了那段日子？', [
            option('odd_jobs', '零工杂活'),
            option('family', '家里帮衬'),
            option('saving', '省吃俭用'),
            option('borrowing', '借一点周转'),
            option('luck', '碰上一点机会'),
          ]),
          softText('t7_patchwork_key_period', '有没有某一阵子特别关键，熬过去以后才松了一口气？'),
          softText('t7_patchwork_self', '现在回头看，那段“先过下去”的日子，把您磨出了什么？')
        )),
      ],
    },
  ];
}

function createQuestionnaireExperienceTailQuestions(): MemoirRootQuestion[] {
  const rootBase = {
    required: false,
    canSkip: true,
  };

  return [
    {
      ...rootBase,
      id: 't8',
      title: '最难的一关',
      description: '轻轻记下路上最难的一关，愿意说多少就说多少。',
      icon: '难',
      phase: 'journey',
      content: '这条路上最难熬、最难过的一关，您最先想到哪一种？',
      hint: '这题比较重。能说多少说多少；不想说细，我们就轻轻放下。',
      answerMode: 'single',
      branchDepthLimits: { skill: 5, money: 4, family: 4, health: 3, defer: 1 },
      options: [
        option('skill', '能力、技术、本事上的难关', seq(
          softText('t8_skill_block', '那一关最卡您的，是哪一步或哪件事？'),
          softMulti('t8_skill_try', '您当时主要靠哪些办法往前过？', [
            option('practice', '反复练'),
            option('ask', '请教别人'),
            option('observe', '自己看、自己琢磨'),
            option('endure', '硬熬'),
            option('change_way', '换一种做法'),
          ]),
          softText('t8_skill_turn', '后来哪一刻让您觉得，这关终于有点过去了？'),
          softText('t8_skill_after', '过了这一关以后，您身上最不一样的是什么？')
        )),
        option('money', '经济压力、手头紧、日子难撑', seq(
          softText('t8_money_period', '如果只记一个最紧的阶段，大概是什么时候？', { maxLength: 80 }),
          softSingle('t8_money_support', '那时候主要靠什么顶过去？', [
            option('self', '自己硬撑'),
            option('family', '家里人一起扛'),
            option('borrow', '借一点、周转一点'),
            option('friends', '有人帮了一把'),
            option('mixed', '很多办法凑在一起'),
          ]),
          softText('t8_money_scene', '那段日子里，有没有一个小细节最能说明“难”？'),
          softText('t8_money_after', '后来日子松一点以后，您对钱、对生活的看法有没有变？')
        )),
        option('family', '家庭变故、家里那头的难', seq(
          softSingle('t8_family_talk_level', '这件事现在说起来，您更愿意到哪一步？', [
            option('can_talk', '可以平静说一说'),
            option('brief', '只能点到为止'),
            option('not_detail', '不想讲细节'),
          ]),
          softText('t8_family_weight', '如果只用很轻的方式记一笔，那件事最重的地方是什么？', { maxLength: 100 }),
          softText('t8_family_changed', '那一关过去以后，您觉得自己哪一点被改变了？')
        )),
        option('health', '身体健康上的难关', seq(
          softSingle('t8_health_effect', '那次健康上的难，主要影响了哪一头？', [
            option('work', '做事工作'),
            option('family', '照顾家里'),
            option('mind', '心气和想法'),
            option('pace', '生活节奏'),
          ]),
          softText('t8_health_adjust', '后来您是怎么一点点调整过来的？'),
          softText('t8_health_now', '现在回头看，身体这件事教会您什么？')
        )),
        option('defer', '这段我不想说，先放一放', seq(
          softText('t8_defer_note', '好，这一关我们先不往里问。前面说过的内容已经保存着，您也可以直接接着聊。', {
            maxLength: 100,
            placeholder: '可以留空，比如：这段以后再说。',
          })
        )),
      ],
    },
    {
      ...rootBase,
      id: 't9',
      title: '谁帮过或拦过',
      description: '记下关键时候帮过您、拦过您，或让您变坚强的人。',
      icon: '人',
      phase: 'journey',
      content: '关键时候，谁帮过您，或者谁让这条路更难走？',
      hint: '不用急着评对错。先把那个人、那份关系，放到故事里。',
      answerMode: 'single',
      branchDepthLimits: { helper: 5, blocker: 4, self_only: 4, many_people: 5 },
      options: [
        option('helper', '有一位或几位贵人帮过我', seq(
          softText('t9_helper_who', '这位帮过您的人，您愿意怎么称呼他/她？', { maxLength: 80 }),
          softSingle('t9_helper_help_type', '他/她帮您的方式更接近哪一种？', [
            option('chance', '给机会'),
            option('teach', '教本事'),
            option('money', '经济上帮一把'),
            option('speak', '替您说话'),
            option('company', '困难时陪着撑住'),
          ]),
          softText('t9_helper_scene', '您最记得他/她帮您的哪个场景？'),
          softText('t9_helper_after', '这份帮助后来把您带到了哪里，或让您少走了哪段弯路？')
        )),
        option('blocker', '也有人拦过、难为过，或者让路更难走', seq(
          softSingle('t9_blocker_relation', '这个阻力更接近哪一种？', [
            option('person', '具体某个人'),
            option('family', '家里不同意'),
            option('workplace', '单位/行当里的阻力'),
            option('custom', '规矩和偏见'),
            option('era', '环境本身难'),
          ]),
          softSingle('t9_blocker_result', '后来这份阻力对您更像什么？', [
            option('delay', '拖慢了路'),
            option('test', '成了考验'),
            option('redirect', '逼到另一条路上'),
            option('scar', '留下了一点伤'),
          ]),
          softText('t9_blocker_scene', '如果愿意说，哪件事最能说明当时怎么被拦了一下？'),
          softText('t9_blocker_now', '现在回头看，您会怎么理解那个人或那份阻力？')
        )),
        option('self_only', '很多时候只能靠自己', seq(
          softMulti('t9_self_only_what', '说“靠自己”，主要靠的是哪些东西？', [
            option('endure', '能熬'),
            option('learn', '肯学'),
            option('work_hard', '肯吃苦'),
            option('decide', '自己拿主意'),
            option('adapt', '会适应'),
          ]),
          softText('t9_self_only_scene', '有没有一件事最能说明，那个时候确实没人能替您扛？'),
          softText('t9_self_only_price', '一个人扛过来，给您留下的代价和底气分别是什么？')
        )),
        option('many_people', '很多人都影响过，很难只说一个', seq(
          softMulti('t9_many_people_types', '这些人里，主要有哪些类型？', [
            option('family', '家里人'),
            option('teachers', '老师前辈'),
            option('friends', '朋友同事'),
            option('partner', '伴侣'),
            option('customers', '主顾客户'),
          ]),
          softSingle('t9_many_people_pick', '如果今天先挑一个最该写进回忆录的人，您会先挑哪一类？', [
            option('helped_most', '帮得最多的人'),
            option('changed_path', '改变路的人'),
            option('remembered', '一直忘不了的人'),
            option('hard_to_choose', '还是很难选'),
          ]),
          softText('t9_many_people_scene', '那我们先留一个共同点：这些人给您的人生，留下了什么？'),
          softText('t9_many_people_later', '后面写成回忆录，您希望这些人被写成“贵人”，还是写成“一路上的人”？')
        )),
      ],
    },
    {
      ...rootBase,
      id: 't10',
      title: '哪一步带到另一个阶段',
      description: '找出把人生带到另一个阶段的那一步。',
      icon: '转',
      phase: 'journey',
      content: '如果挑一步转折，哪一步最像把您带到了人生另一个阶段？',
      hint: '转折不一定很大，也可能是搬一次家、换一份活、成一个家。',
      answerMode: 'single',
      branchDepthLimits: { move: 5, career_change: 6, marriage: 4, era_change: 5 },
      options: [
        option('move', '迁居、离开或换了生活地方', seq(
          softText('t10_move_from_to', '那一步大概是从哪里到哪里？', { maxLength: 100 }),
          softSingle('t10_move_drive', '这次迁动更像是主动还是被推着？', [
            option('active', '主动想试'),
            option('forced', '形势逼着'),
            option('family', '家里安排'),
            option('mixed', '两头都有'),
          ]),
          softMulti('t10_move_changed', '换地方以后，最先变的是哪些？', [
            option('work', '做事谋生'),
            option('people', '身边的人'),
            option('mind', '想法眼界'),
            option('family', '家里安排'),
            option('identity', '自己身份'),
          ]),
          softText('t10_move_scene', '到新地方以后，哪一幕让您知道“我真的到另一个阶段了”？'),
          softText('t10_move_now', '现在看，那次迁动是把您带远了，还是把您带开了？')
        )),
        option('career_change', '换行、转岗，或做事方式变了', seq(
          softText('t10_change_before_after', '那次变化前后，您分别在做什么？', { maxLength: 120 }),
          softSingle('t10_change_reason', '为什么会转？', [
            option('opportunity', '看见机会'),
            option('pressure', '原来的路走不动'),
            option('person', '有人带了一把'),
            option('family', '家里需要'),
            option('era', '时代环境变了'),
          ]),
          softMulti('t10_change_hard', '转的时候最难适应的是什么？', [
            option('skill', '本事要重来'),
            option('people', '人脉环境变了'),
            option('income', '收入不稳'),
            option('face', '面子和身份'),
            option('confidence', '心里没底'),
          ]),
          softText('t10_change_scene', '有没有一个小场景最能说明那次转变的难？'),
          softText('t10_change_result', '后来什么最能说明，那次转变真的把人生带进了新阶段？')
        )),
        option('marriage', '结婚成家以后，人生阶段变了', seq(
          softSingle('t10_marriage_changed', '成家后最先变的是什么？', [
            option('duty', '责任'),
            option('pace', '日子节奏'),
            option('money', '花钱和谋生'),
            option('place', '住处和去留'),
            option('mind', '心态'),
          ]),
          softText('t10_marriage_scene', '有没有一件小事，让您忽然觉得自己真的成了家里顶事的人？'),
          softText('t10_marriage_now', '现在回头看，成家给您带来的最大重量是什么？')
        )),
        option('era_change', '时代变化把人带到了新阶段', seq(
          softSingle('t10_era_kind', '那次时代变化，最先落到您身上的是哪一头？', [
            option('work', '工作谋生'),
            option('place', '去留位置'),
            option('family', '家里安排'),
            option('market', '市场和行当'),
            option('mind', '想法眼界'),
          ]),
          softMulti('t10_era_response', '面对变化，您当时主要怎么应对？', [
            option('follow', '跟着变'),
            option('wait', '先观望'),
            option('learn', '重新学'),
            option('hold', '守住原来的东西'),
            option('forced', '被推着走'),
          ]),
          softText('t10_era_scene', '哪一件事最能说明那个时代真的变了？'),
          softText('t10_era_self', '时代变了以后，您觉得自己被迫改变了什么，又守住了什么？')
        )),
      ],
    },
    {
      ...rootBase,
      id: 't11',
      title: '最拿得出手的一件事',
      description: '留下一件您心里最有分量的事。',
      icon: '重',
      phase: 'journey',
      content: '一路走到这里，如果只先记一件最有分量的事，您想从哪一种讲起？',
      hint: '可以是作品成果，也可以是一个责任、一个决定，或一件别人未必知道的事。',
      answerMode: 'single',
      branchDepthLimits: { work: 5, role: 4, decision: 5, unforgettable: 4 },
      options: [
        option('work', '一件作品、成果，或做成的事', seq(
          softText('t11_work_name', '这件事或这个成果，您愿意怎么称呼它？', { maxLength: 100 }),
          softMulti('t11_work_weight', '它的分量主要在哪些地方？', [
            option('hard', '做得不容易'),
            option('skill', '体现本事'),
            option('people', '帮到别人'),
            option('recognition', '被人认可'),
            option('self_proof', '证明自己'),
          ]),
          softText('t11_work_scene', '它最不容易的那一幕，发生在哪里？'),
          softText('t11_work_now', '现在回头看，它在您一生里算什么位置？')
        )),
        option('role', '某个角色或责任，我一直扛得很重', seq(
          softSingle('t11_role_type', '这个角色更接近哪一类？', [
            option('family', '家里角色'),
            option('work', '工作责任'),
            option('community', '对别人承担的事'),
            option('master', '师傅/长辈/带人的角色'),
          ]),
          softText('t11_role_how', '最重的时候，您是怎么把它扛下来的？'),
          softText('t11_role_seen', '别人有没有真正看见这份责任？如果没有，您希望现在怎么记它？')
        )),
        option('decision', '一次关键决定，后来影响很深', seq(
          softText('t11_decision_what', '那次决定，最简单地说，是做了什么取舍？'),
          softSingle('t11_decision_hardest', '当时最难的是哪一头？', [
            option('family', '家里'),
            option('money', '钱和日子'),
            option('future', '前途不确定'),
            option('people', '别人不理解'),
            option('self', '自己心里过不去'),
          ]),
          softText('t11_decision_scene', '做决定前后，哪一幕最清楚？'),
          softText('t11_decision_after', '后来什么最能说明，那次决定真的改变了后面的路？')
        )),
        option('unforgettable', '说不上最拿得出手，但有一件事一直忘不了', seq(
          softText('t11_unforgettable_image', '那件事最先浮出来的是哪个画面？'),
          softSingle('t11_unforgettable_reason', '它一直忘不了，更像因为什么？', [
            option('warm', '温暖'),
            option('regret', '遗憾'),
            option('shock', '震动'),
            option('pride', '自豪'),
            option('lesson', '教训'),
          ]),
          softText('t11_unforgettable_now', '现在再想起它，您最想替当时的自己说什么？')
        )),
      ],
    },
    {
      ...rootBase,
      id: 't12',
      title: '这条路后来怎么变了',
      description: '看看这条路后来怎样变，您又怎样跟着变。',
      icon: '变',
      phase: 'journey',
      content: '这条路走到后来，您觉得变化最大的是哪一块？',
      hint: '变化可以来自行当、市场、家里责任，也可以来自年纪和心境。',
      answerMode: 'single',
      branchDepthLimits: { line_of_work: 5, market: 5, family_duty: 4, retired_reset: 4, hard_to_say: 5 },
      options: [
        option('line_of_work', '做的这门事本身变了', seq(
          softSingle('t12_line_change_type', '它最明显是哪里变了？', [
            option('craft', '做法/技术变了'),
            option('people', '看这件事的人变了'),
            option('tools', '工具材料变了'),
            option('rules', '规矩标准变了'),
            option('both', '里外都变了'),
          ]),
          softText('t12_line_when', '您最早从什么时候感觉到它真的不一样了？'),
          softText('t12_line_keep', '这些变化里，您最想守住的是什么？'),
          softText('t12_line_now', '现在这门事和年轻时最不像的地方是什么？')
        )),
        option('market', '市场、谋生方式、挣钱路子变了', seq(
          softSingle('t12_market_signal', '最早让您感到“路子变了”的信号是什么？', [
            option('customers', '客户/主顾变了'),
            option('price', '价格收入变了'),
            option('platform', '渠道平台变了'),
            option('competition', '竞争变了'),
            option('demand', '人们需要的东西变了'),
          ]),
          softMulti('t12_market_adjust', '您当时怎么调整自己？', [
            option('learn', '学新东西'),
            option('change_product', '改做法/改产品'),
            option('find_people', '找新的人和渠道'),
            option('hold', '守住原来的东西'),
            option('reduce', '慢慢少做'),
          ]),
          softText('t12_market_loss_gain', '变化里，您觉得最可惜失去的是什么？又得到了一点什么？'),
          softText('t12_market_self', '这段变化把您磨成了一个怎样做事的人？')
        )),
        option('family_duty', '家庭责任把后来的路改了不少', seq(
          softSingle('t12_family_duty_type', '后来最牵动您的家庭责任是哪一头？', [
            option('children', '子女'),
            option('parents', '父母长辈'),
            option('partner', '伴侣'),
            option('grandchildren', '孙辈'),
            option('whole_family', '整个家'),
          ]),
          softText('t12_family_duty_adjust', '为了顾住这头，您放下过或改变过什么？'),
          softText('t12_family_duty_now', '现在回头看，那更像牺牲，还是另一种成全？')
        )),
        option('retired_reset', '退休以后，整条路像重新排了一遍', seq(
          softMulti('t12_retired_reset_changes', '退休前后，变化最明显的是哪些？', [
            option('time', '时间'),
            option('identity', '身份'),
            option('people', '来往的人'),
            option('money', '收入安排'),
            option('mind', '心态'),
          ]),
          softText('t12_retired_reset_pick', '后来您是怎么慢慢安排“接下来怎么过”的？'),
          softText('t12_retired_reset_now', '现在这样的安排，最像您心里想要的日子吗？')
        )),
        option('hard_to_say', '变了很多，很难从一处说起', seq(
          softMulti('t12_hard_to_say_parts', '如果先拆开看，哪些一起在变？', [
            option('work', '做事方式'),
            option('place', '住的地方'),
            option('family', '家庭关系'),
            option('mind', '自己的想法'),
            option('body', '身体和精力'),
          ]),
          softSingle('t12_hard_to_say_stage', '变化最集中的，大概是哪一段？', [
            option('young', '年轻起步时'),
            option('middle', '中年承担时'),
            option('late', '年纪渐长以后'),
            option('all_along', '一路都在变'),
          ]),
          softText('t12_hard_to_say_one', '那我们先挑最有画面的一处变化，它是什么？'),
          softText('t12_hard_to_say_now', '这些变化最后把您带成了一个怎样的人？')
        )),
      ],
    },
    {
      ...rootBase,
      id: 't13',
      title: '成家、伴侣和家庭角色',
      description: '成家、伴侣和家庭角色，愿意说到哪里就说到哪里。',
      icon: '家',
      phase: 'present',
      content: '如果从成家、伴侣和家庭角色说起，您更愿意先聊哪一头？',
      hint: '这题不硬追。愿意说我们就慢慢说；不愿意说，就先轻轻放下。',
      answerMode: 'single',
      branchDepthLimits: { marriage_story: 5, partner_influence: 5, duty_first: 4, defer: 2 },
      options: [
        option('marriage_story', '我愿意讲讲成家这一路', seq(
          softText('t13_marriage_when', '这段日子，您愿意从哪个时候开始记？', { maxLength: 80 }),
          softMulti('t13_marriage_change', '成家以后，最先变的是哪些？', [
            option('place', '住处'),
            option('money', '钱和日子'),
            option('duty', '责任'),
            option('mind', '心态'),
            option('people', '和亲人的关系'),
          ]),
          softText('t13_marriage_hard', '这一路里最不容易的一段，是什么？'),
          softText('t13_marriage_weight', '现在回头看，这段关系在您一生里最重要的分量是什么？')
        )),
        option('partner_influence', '伴侣对我后来的人生方向影响很大', seq(
          softSingle('t13_partner_area', '这种影响更接近哪方面？', [
            option('work', '工作和谋生'),
            option('family', '家庭安排'),
            option('mind', '看事情的方式'),
            option('place', '去留与定居'),
            option('support', '困难时互相撑住'),
          ]),
          softText('t13_partner_scene', '有没有一件事最能说明这种影响？'),
          softText('t13_partner_now', '现在您会怎么说这份影响，是托住、改变，还是陪着走过？'),
          softText('t13_partner_if_not', '如果没有这份影响，后来的人生会差很多吗？')
        )),
        option('duty_first', '很多时候，是家庭责任先放在前头', seq(
          softSingle('t13_duty_type', '最先压到肩上的，主要是哪种责任？', [
            option('raising', '养育孩子'),
            option('elders', '照顾长辈'),
            option('money', '撑起家用'),
            option('relationship', '维系一家人'),
            option('mixed', '几头一起'),
          ]),
          softText('t13_duty_choice', '为了顾住这头，您放下过、改过什么？'),
          softText('t13_duty_self', '这份责任把您变成了怎样的人？')
        )),
        option('defer', '这题我想轻一点，先不多说', seq(
          softText('t13_defer_note', '好，这里我先轻轻记一笔。前面说过的内容都在，等您愿意时再回来。', {
            maxLength: 100,
            placeholder: '可以留空，比如：这段先放一放。',
          })
        )),
      ],
    },
    {
      ...rootBase,
      id: 't14',
      title: '子女、徒弟、晚辈',
      description: '说说子女、徒弟、学生，或被您影响过的晚辈。',
      icon: '传',
      phase: 'present',
      content: '说到子女、徒弟、学生，或被您带过的晚辈，您更想先从哪一头聊？',
      hint: '没有徒弟也没关系。普通家里晚辈、学生、年轻人，都可以算在这里。',
      answerMode: 'single',
      branchDepthLimits: { children: 5, apprentices: 5, both: 6, none_or_defer: 2 },
      options: [
        option('children', '先说子女、家里晚辈', seq(
          softSingle('t14_children_role', '在子女晚辈面前，您更像哪一种长辈？', [
            option('strict', '要求比较严'),
            option('supportive', '背后支持'),
            option('quiet', '话不多但心里惦记'),
            option('practical', '教他们过日子'),
            option('mixed', '几种都有'),
          ]),
          softMulti('t14_children_value', '这些年，您最看重他们哪些方面？', [
            option('health', '平安健康'),
            option('work', '能立住'),
            option('character', '做人做事'),
            option('family', '一家人和气'),
            option('independent', '能自己拿主意'),
          ]),
          softText('t14_children_worry', '如果还有点放不下，通常是哪一头？'),
          softText('t14_children_message', '最想留给他们的一句话或一种做法，会是什么？')
        )),
        option('apprentices', '更想说徒弟、学生、跟着学的人', seq(
          softText('t14_apprentices_start', '最早带人、教人，是从什么时候开始的？', { maxLength: 80 }),
          softSingle('t14_apprentices_way', '您更接近哪一种带法？', [
            option('strict', '要求比较严'),
            option('patient', '慢慢带着走'),
            option('practice', '边做边教'),
            option('watch', '让他先看再上手'),
            option('mixed', '看人来带'),
          ]),
          softMulti('t14_apprentices_hard', '带徒弟/学生最难的是哪些？', [
            option('patience', '耐心'),
            option('foundation', '基本功'),
            option('attitude', '态度'),
            option('inherit', '能不能接住精神'),
            option('life', '各人生活压力不同'),
          ]),
          softText('t14_apprentices_scene', '有没有一个教人的画面，让您觉得这个人真学进去了，或还差一口气？'),
          softText('t14_apprentices_legacy', '如果有人把您的东西接过去，您最希望他接住的到底是什么？')
        )),
        option('both', '子女和徒弟/学生，两头都想说', seq(
          softSingle('t14_both_first', '如果先开一头，您想先从哪边说？', [
            option('children', '先说子女'),
            option('apprentices', '先说徒弟/学生'),
          ]),
          softMulti('t14_both_common', '这两头放在一起，您最想传下去的有哪些共同点？', [
            option('character', '做人'),
            option('skill', '本事'),
            option('attitude', '态度'),
            option('family', '顾家和责任'),
            option('independence', '自己立得住'),
          ]),
          softText('t14_both_difference', '真正带起来时，对子女和对徒弟，最大的不同是什么？'),
          softText('t14_both_unsettled', '现在这两头里，哪一头最让您放心，哪一头还放不下？'),
          softText('t14_both_legacy', '以后别人记住您时，您更希望被记住“养成了人”，还是“教下了东西”？')
        )),
        option('none_or_defer', '没有，或者这题先放一放', seq(
          softText('t14_defer_note', '好，这里我们先轻轻放下。后面您想说时，我再帮您接回来。', {
            maxLength: 100,
            placeholder: '可以留空，比如：这题先放一放。',
          })
        )),
      ],
    },
    {
      ...rootBase,
      id: 't15',
      title: '回头看当年的自己',
      description: '回头看看当年的自己，不急着下结论。',
      icon: '望',
      phase: 'present',
      content: '现在回头看当年的自己，哪一种说法更接近您心里的感觉？',
      hint: '不用说得圆满。真实一点、短一点，都可以。',
      answerMode: 'single',
      branchDepthLimits: { agree: 4, regret_but_ok: 5, would_change: 5, hard_to_say: 3 },
      options: [
        option('agree', '大体认同当年的选择', seq(
          softSingle('t15_agree_part', '最让您认同的是哪一块？', [
            option('work', '走的路'),
            option('family', '对家的承担'),
            option('character', '做人方式'),
            option('endure', '当年的坚持'),
            option('choice', '某个关键选择'),
          ]),
          softText('t15_agree_proof', '哪件事最能说明您为什么认同当年的自己？'),
          softText('t15_agree_words', '如果现在对当年的自己说一句话，您会说什么？')
        )),
        option('regret_but_ok', '也有遗憾，但不后悔', seq(
          softSingle('t15_regret_kind', '这份遗憾更接近哪一类？', [
            option('person', '某个人'),
            option('chance', '错过的机会'),
            option('family', '家里的亏欠'),
            option('self', '对自己的亏欠'),
            option('time', '时间过去了'),
          ]),
          softText('t15_regret_why_ok', '可您为什么又说“不后悔”？'),
          softText('t15_regret_price', '那份代价，后来是怎么一点点消化掉的？'),
          softText('t15_regret_now', '现在再说这件事，心里更像放下了，还是学会带着它过？')
        )),
        option('would_change', '如果能重来，有一两处会改一点', seq(
          softText('t15_change_what', '最想改动的一处，会是什么？'),
          softSingle('t15_change_reason', '想改它，主要是因为什么？', [
            option('less_hard', '想少吃一点苦'),
            option('person', '想更好对某个人'),
            option('chance', '想抓住机会'),
            option('self', '想更照顾自己'),
            option('path', '想换一种走法'),
          ]),
          softText('t15_change_result', '如果真改了，后来的日子会更好，还是只是变成另一种难？'),
          softText('t15_change_now', '今天能这样平静回看，对您来说说明了什么？')
        )),
        option('hard_to_say', '一时说不上来', seq(
          softMulti('t15_hard_to_say_image', '如果不下结论，当年的自己更像哪些样子？', [
            option('young', '年轻气盛'),
            option('hardworking', '很能吃苦'),
            option('confused', '也迷糊'),
            option('responsible', '早早担事'),
            option('ordinary', '就是普通人过日子'),
          ]),
          softText('t15_hard_to_say_now', '现在的您，最不像当年的哪一点？')
        )),
      ],
    },
    {
      ...rootBase,
      id: 't16',
      title: '一生最值、最放不下',
      description: '轻轻拢一拢这一生最值、最放不下的部分。',
      icon: '心',
      phase: 'present',
      content: '如果把这一生往一起拢一拢，您更愿意先从哪一头说？',
      hint: '这题比较重，我们不盘问。愿意说到哪里，就停在哪里。',
      answerMode: 'single',
      branchDepthLimits: { worthwhile: 4, cannot_let_go: 4, unfinished: 3, defer: 1 },
      options: [
        option('worthwhile', '先说最值得的那一部分', seq(
          softSingle('t16_worth_kind', '最值得的，更接近哪一种？', [
            option('family', '家里人'),
            option('work', '做成的事'),
            option('skill', '一门本事'),
            option('character', '做人方式'),
            option('survive', '把日子过下来了'),
          ]),
          softText('t16_worth_scene', '如果只挑一件事或一段日子来代表“值得”，您会挑什么？'),
          softText('t16_worth_why', '它为什么在您心里占这么重？')
        )),
        option('cannot_let_go', '更想说最放不下的人或事', seq(
          softSingle('t16_letgo_type', '这份放不下，更接近什么？', [
            option('person', '一个人'),
            option('family', '家里一件事'),
            option('regret', '一份遗憾'),
            option('promise', '一个没完成的心愿'),
            option('place', '某个地方'),
          ]),
          softText('t16_letgo_light', '如果只用很轻的方式记一笔，它为什么一直留在心里？'),
          softText('t16_letgo_now', '现在和它相处，您更像是在守着它，还是慢慢放它过去？')
        )),
        option('unfinished', '还有一点遗憾，或一直没了结', seq(
          softText('t16_unfinished_what', '如果只说一句，那件没了结的事是什么？'),
          softText('t16_unfinished_meaning', '今天还能把它说出来，对您来说意味着什么？')
        )),
        option('defer', '这题先轻轻带过', seq(
          softText('t16_defer_note', '好，这题我们先不往重处走。您可以留一句很短的提示，也可以空着。', {
            maxLength: 100,
            placeholder: '可以留空，比如：先轻轻带过。',
          })
        )),
      ],
    },
    {
      ...rootBase,
      id: 't17',
      title: '想留给后人的是什么',
      description: '想一想，最希望后人从您这里带走什么。',
      icon: '留',
      phase: 'blessing',
      content: '如果让后人从您这一生里带走一点东西，您最想留下哪一种？',
      hint: '可以是一句话、一种做事方式，也可以是一门经验、手艺或生活门道。',
      answerMode: 'single',
      branchDepthLimits: { words: 4, way_of_doing: 4, skill_or_experience: 5, both: 5 },
      options: [
        option('words', '留一句话、一种提醒', seq(
          softText('t17_words_what', '这句话如果说得最简单，会是什么？', { maxLength: 100 }),
          softSingle('t17_words_to_whom', '您最想把它留给谁？', [
            option('family', '家里人'),
            option('young', '年轻人'),
            option('apprentices', '徒弟/学生'),
            option('everyone', '后来看到这段故事的人'),
          ]),
          softText('t17_words_why', '为什么这句话是您最想留下的？')
        )),
        option('way_of_doing', '留一种做事、做人的方式', seq(
          softMulti('t17_way_parts', '这种方式里，最重要的是哪些？', [
            option('honest', '实在'),
            option('patient', '耐心'),
            option('responsible', '有担当'),
            option('craftsmanship', '把事做好'),
            option('kind', '对人厚道'),
          ]),
          softText('t17_way_source', '您觉得自己是在哪些年里，把这套做法慢慢熬出来的？'),
          softText('t17_way_future', '如果后来的人真记住这一点，您希望他们怎么用？')
        )),
        option('skill_or_experience', '留一门手艺、经验，或一套门道', seq(
          softText('t17_skill_core', '如果只留最核心的一点，它是什么？'),
          softSingle('t17_skill_form', '您更希望它怎么留下来？', [
            option('people', '留在人身上'),
            option('words', '留成文字经验'),
            option('works', '留在作品或做法里'),
            option('family', '留在家里规矩里'),
            option('mixed', '几种都要一点'),
          ]),
          softText('t17_skill_hard', '您最担心后来的人接不住的是哪一块？'),
          softText('t17_skill_hope', '如果真有人接住了，您最希望他接住的到底是什么？')
        )),
        option('both', '既想留给家里人，也想留给更大一点的人群', seq(
          softText('t17_both_family', '如果先说家里人，您最想留给他们哪一点？'),
          softText('t17_both_public', '如果放大一点，您又最想留给后来的人什么？'),
          softMulti('t17_both_difference', '这两种“留下”，在您心里主要差在哪？', [
            option('closeness', '亲疏不同'),
            option('detail', '家里能说细，外面只能说大意'),
            option('responsibility', '责任不同'),
            option('same_root', '其实根是一样的'),
          ]),
          softText('t17_both_now', '如果以后别人记住您，您最希望别人记住您留下了什么？')
        )),
      ],
    },
    {
      ...rootBase,
      id: 't18',
      title: '还有哪段不记会可惜',
      description: '最后留一个口子，把还舍不得漏掉的人和事补上。',
      icon: '补',
      phase: 'blessing',
      content: '最后我想给您留一个口子。还有哪一段，现在不记以后会觉得可惜？',
      hint: '可以补一件事、一个人、一段一直没机会说的话；也可以今天先到这里。',
      answerMode: 'single',
      branchDepthLimits: { single_event: 4, important_person: 4, unsaid_words: 5, stop_here: 1 },
      options: [
        option('single_event', '还有一件事，现在不记以后会可惜', seq(
          softText('t18_event_name', '那件事，您愿意先用一句最简单的话记下来吗？', { maxLength: 100 }),
          softSingle('t18_event_kind', '它更像哪一种事？', [
            option('warm', '温暖的事'),
            option('hard', '艰难的事'),
            option('turning', '转折的事'),
            option('ordinary', '普通但舍不得丢的事'),
            option('regret', '带点遗憾的事'),
          ]),
          softText('t18_event_why', '它为什么一直留在您心里，觉得该记一笔？'),
          softText('t18_event_now', '今天把它说出来，像是补了一笔、放下一点，还是终于没让它丢掉？')
        )),
        option('important_person', '还有一个重要的人，想再记一笔', seq(
          softText('t18_person_call', '那个人，您想先怎么称呼他/她？', { maxLength: 80 }),
          softMulti('t18_person_weight', '这个人重要，主要因为哪些？', [
            option('raised', '照看/养育过您'),
            option('helped', '帮过您'),
            option('taught', '教过您'),
            option('loved', '彼此牵挂'),
            option('unfinished', '有话没说完'),
          ]),
          softText('t18_person_scene', '如果只为他/她留一个画面，您会留哪一个？'),
          softText('t18_person_line', '如果只为他/她留一句话，您最想留下哪一句？')
        )),
        option('unsaid_words', '还有一段一直没机会好好说的话', seq(
          softSingle('t18_unsaid_to_type', '这段话最想对谁说？', [
            option('family', '家里人'),
            option('partner', '伴侣'),
            option('friend', '朋友/熟人'),
            option('apprentice', '徒弟/学生/晚辈'),
            option('self', '对当年的自己'),
          ]),
          softText('t18_unsaid_core', '这段话最核心的一句，会是什么？'),
          softText('t18_unsaid_hold', '这些年为什么一直没机会好好说？'),
          softText('t18_unsaid_now', '今天能把它说出来，对您来说更像补上了什么？')
        )),
        option('stop_here', '今天先到这儿，已经差不多了', seq(
          softText('t18_stop_here_saved', '好，今天先到这里。前面说过的内容已经保存好了，等您有空回来，我们还可以从这里继续补。', {
            maxLength: 80,
            placeholder: '可以留空，不用再补。',
          })
        )),
      ],
    },
  ];
}

memoirQuestionnaire.version = 30;
memoirQuestionnaire.questions = [
  memoirQuestionnaire.questions[0],
  ...createQuestionnaireExperienceQuestions(),
  ...createQuestionnaireExperienceTailQuestions(),
];
