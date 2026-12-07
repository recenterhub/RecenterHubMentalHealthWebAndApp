import React, { useState } from 'react';
import { BookOpen, Music, FileText, Heart, Activity, Check, Clock, Target, ChevronDown, ChevronUp, PenLine, X, Video, Headphones } from 'lucide-react';
import { GuidedJournaling } from './GuidedJournaling';

interface ResourcesProps {
  userProfile: any;
}

export function Resources({ userProfile }: ResourcesProps) {
  const [activeTab, setActiveTab] = useState<'exercises' | 'books' | 'stories' | 'poems' | 'songs' | 'videos' | 'audio' | 'journaling'>('exercises');
  const [completedExercises, setCompletedExercises] = useState<number[]>([]);
  const [expandedExercise, setExpandedExercise] = useState<number | null>(null);
  const [readingItem, setReadingItem] = useState<any | null>(null);
  const [readingType, setReadingType] = useState<'book' | 'story' | 'poem' | null>(null);

  const exercises = [
    {
      id: 1,
      title: 'Mindfulness Meditation',
      duration: '10 min',
      difficulty: 'Easy',
      description: 'Practice focused breathing and present-moment awareness',
      category: 'Mental',
      benefits: 'Reduces anxiety, improves focus, and promotes emotional regulation',
      steps: [
        'Find a quiet, comfortable place to sit or lie down',
        'Close your eyes and take three deep breaths, inhaling through your nose and exhaling through your mouth',
        'Focus your attention on your natural breathing pattern without trying to change it',
        'Notice the sensation of air entering and leaving your nostrils',
        'When your mind wanders (and it will), gently acknowledge the thought and return focus to your breath',
        'Continue for 10 minutes, being kind to yourself when you get distracted',
        'Slowly open your eyes and notice how you feel',
      ],
    },
    {
      id: 2,
      title: 'Gratitude Journal',
      duration: '5 min',
      difficulty: 'Easy',
      description: "Write down things you're grateful for to cultivate positive thinking",
      category: 'Mental',
      benefits: 'Improves mood, increases life satisfaction, and promotes positive thinking',
      steps: [
        'Get a notebook or open a notes app on your device',
        "Write today's date at the top",
        "List three specific things you're grateful for today",
        'For each item, write why you\'re grateful and how it makes you feel',
        'Be specific — instead of "my family," try "my sister calling to check on me"',
        'Read through your entries and notice the positive feelings',
        'Try to make this a daily habit, preferably at the same time each day',
      ],
    },
    {
      id: 3,
      title: 'Emotion Wheel Exercise',
      duration: '15 min',
      difficulty: 'Medium',
      description: 'Identify and understand your emotions using an emotion wheel',
      category: 'Mental',
      benefits: 'Improves emotional awareness and self-understanding',
      steps: [
        'Imagine an emotion wheel with basic emotions in the center (happy, sad, angry, fearful, surprised, disgusted)',
        'Ask yourself: "What am I feeling right now?"',
        'Identify the basic emotion category you\'re experiencing',
        'Get more specific — if you\'re "sad," are you disappointed, lonely, or hurt?',
        'Name the specific emotion out loud or write it down',
        'Notice where you feel this emotion in your body',
        'Journal about what triggered this emotion and what you need',
        'Practice self-compassion — all emotions are valid',
      ],
    },
    {
      id: 4,
      title: 'Cognitive Restructuring',
      duration: '20 min',
      difficulty: 'Medium',
      description: 'Challenge and reframe negative thought patterns',
      category: 'Mental',
      benefits: 'Reduces negative thinking and builds resilience',
      steps: [
        'Identify a negative thought you\'ve been having (e.g., "I\'m a failure")',
        'Write down the thought exactly as it appears in your mind',
        'Ask: "What evidence do I have that this thought is true?"',
        'Ask: "What evidence do I have that this thought is false?"',
        'Consider: "What would I tell a friend who had this thought?"',
        'Create a more balanced, realistic thought (e.g., "I\'m struggling right now, but I\'ve succeeded before")',
        'Write down this new thought and read it aloud',
        'Notice how you feel with this more balanced perspective',
      ],
    },
    {
      id: 5,
      title: 'Progressive Muscle Relaxation',
      duration: '15 min',
      difficulty: 'Easy',
      description: 'Systematically tense and release muscle groups to release tension',
      category: 'Physical',
      benefits: 'Releases physical tension and promotes deep relaxation',
      steps: [
        'Lie down in a comfortable position',
        'Take three deep, calming breaths',
        'Starting with your feet: Tense the muscles tightly for 5 seconds, then release completely',
        'Notice the difference between tension and relaxation',
        'Move to calves: Tense for 5 seconds, release',
        'Continue with thighs, buttocks, stomach, chest, hands, arms, shoulders, neck, and face',
        'For each muscle group, tense for 5 seconds, then release for 10–15 seconds',
        'Finish with three deep breaths and notice your overall relaxation',
      ],
    },
    {
      id: 6,
      title: 'Social Skills Practice',
      duration: '25 min',
      difficulty: 'Medium',
      description: 'Interactive scenarios to build confidence in social situations',
      category: 'Mental',
      benefits: 'Reduces social anxiety and builds confidence',
      steps: [
        'Identify a social situation that causes you anxiety (e.g., meeting new people, speaking up in groups)',
        'Write down what specifically makes you anxious about this situation',
        'Break down the situation into smaller, manageable steps',
        'Practice positive self-talk: "I can handle this," "I have valuable things to say"',
        'Role-play the situation in your mind or with a trusted person',
        'Start with the easiest step — practice in low-pressure situations first',
        'Reflect on what went well after each practice session',
        'Gradually increase the difficulty as you build confidence',
      ],
    },
  ];

  const books = [
    {
      title: 'The Anxiety and Phobia Workbook',
      author: 'Edmund Bourne',
      category: 'Anxiety',
      description: 'Comprehensive guide to managing anxiety disorders with practical exercises and techniques.',
      fullContent: `This landmark workbook has helped millions of people overcome debilitating fear and worry. Dr. Bourne outlines a complete anxiety management programme with techniques drawn from cognitive-behavioural therapy, mindfulness, and relaxation training.

**Key Insights:**

• **Understanding your anxiety** — Bourne begins by helping readers distinguish between normal anxiety and clinical anxiety disorders, explaining the physiology of the fight-or-flight response and why modern threats trigger ancient survival mechanisms.

• **Relaxation techniques** — The book teaches abdominal breathing, progressive muscle relaxation, and visualisation as first-line tools. Consistent daily practice is emphasised — even 20 minutes a day can meaningfully reduce baseline anxiety within weeks.

• **Cognitive restructuring** — A large section tackles anxious self-talk and catastrophic thinking. Readers learn to identify automatic negative thoughts, challenge their evidence, and replace them with more realistic appraisals.

• **Exposure therapy fundamentals** — Bourne explains how gradual, systematic exposure to feared situations rewires avoidance patterns. He provides step-by-step hierarchies for common phobias including social anxiety, agoraphobia, and health anxiety.

• **Lifestyle foundations** — Nutrition, exercise, sleep, and reducing stimulants like caffeine are addressed as underrated pillars of anxiety management.

• **Medication overview** — The book offers a balanced, non-prescriptive overview of how anxiolytic and antidepressant medications work, empowering readers to have better conversations with their doctors.

**Who it helps most:** People with generalised anxiety disorder, panic disorder, specific phobias, social anxiety, and those who want a self-directed, evidence-based workbook format with exercises they can complete at their own pace.`,
    },
    {
      title: 'Feeling Good: The New Mood Therapy',
      author: 'David D. Burns',
      category: 'Depression',
      description: 'Evidence-based cognitive behavioural therapy techniques for overcoming depression.',
      fullContent: `Often described as the most influential self-help book in the history of psychology, this 1980 classic introduced cognitive therapy to the general public and remains a standard recommendation from therapists worldwide.

**Key Insights:**

• **The cognitive model of depression** — Burns explains that depression is not caused by circumstances or chemical imbalance alone, but primarily by distorted thinking patterns. When we can identify and correct these distortions, mood improves — often dramatically.

• **The ten cognitive distortions** — Burns catalogues the most common thinking errors: all-or-nothing thinking, overgeneralisation, mental filter, disqualifying the positive, jumping to conclusions, magnification, emotional reasoning, "should" statements, labelling, and personalisation. Recognising your own distortions is the first step to challenging them.

• **The triple-column technique** — A practical worksheet that helps readers capture automatic negative thoughts, identify the distortion type, and generate a rational response. Studies show that regular practice of this technique produces antidepressant effects.

• **Behavioural activation** — Burns addresses the paralysis of depression through scheduling pleasurable and achievement-based activities, even when motivation is absent. Action precedes motivation, not the other way around.

• **Dealing with procrastination** — A practical chapter addresses how depression and anxiety fuel avoidance, with concrete tools like the "do-nothing" technique and breaking tasks into tiny steps.

• **Overcoming guilt and shame** — Burns distinguishes healthy remorse (which motivates change) from toxic guilt (which entrenches self-blame), providing tools to process each appropriately.

**Research note:** Burns conducted some of the earliest studies showing that bibliotherapy — simply reading this book — produces statistically significant improvements in depression scores, comparable in some trials to medication.`,
    },
    {
      title: 'The Body Keeps the Score',
      author: 'Bessel van der Kolk',
      category: 'Trauma',
      description: 'Understanding how trauma affects the brain, body, and mind, with paths to healing.',
      fullContent: `A landmark work that changed how both clinicians and the public understand trauma. Van der Kolk, one of the world's leading trauma researchers, draws on decades of clinical work and neuroscience to explain why traumatic experiences live in the body long after the event has passed.

**Key Insights:**

• **Trauma reorganises the brain** — Using neuroimaging research, van der Kolk shows how trauma disrupts the prefrontal cortex (rational thinking), activates the amygdala (threat detection), and dysregulates the body's stress systems. This explains why trauma survivors often cannot "just move on" by willpower alone.

• **Trauma lives in the body** — Survivors frequently experience somatic symptoms: chronic pain, digestive problems, autoimmune conditions, and an inability to feel safe in their own bodies. The body literally encodes the memory of threat.

• **The limits of talk therapy** — Van der Kolk argues that conventional talk therapy, while valuable, often cannot reach the subcortical brain regions where trauma is stored. He advocates for body-based treatments.

• **EMDR (Eye Movement Desensitisation and Reprocessing)** — The book provides an accessible explanation of EMDR's mechanism and strong evidence base for treating PTSD, helping readers understand why this strange-seeming therapy produces rapid results.

• **Yoga and body awareness** — Van der Kolk presents compelling research showing that trauma-sensitive yoga helps survivors reconnect with their bodies, reduce hyperarousal, and develop interoceptive awareness.

• **Theatre and community** — A surprising final section argues that drama, community rituals, and collective storytelling have always been humanity's primary tools for processing collective trauma.

**Why this matters:** This book validates the experiences of millions of survivors who were told their physical symptoms were imaginary or their inability to recover was a character flaw. It is both scientifically rigorous and deeply humane.`,
    },
    {
      title: 'Lost Connections',
      author: 'Johann Hari',
      category: 'Depression',
      description: 'Exploring the real causes of depression and the unexpected solutions.',
      fullContent: `Journalist Johann Hari spent three years travelling the world to interview leading scientists and sufferers of depression, questioning whether the dominant biological model of depression — the chemical imbalance theory — tells the whole story.

**Key Insights:**

• **Nine causes of depression and anxiety** — Hari proposes that depression is often a rational response to disconnection: from meaningful work, from other people, from meaningful values, from status and respect, from the natural world, from a hopeful future, from childhood trauma, from real status, and from a secure future.

• **The serotonin story is incomplete** — Hari examines the research behind the "chemical imbalance" theory and argues that the evidence has been more complex and contested than the pharmaceutical industry has acknowledged. This is not an anti-medication argument, but a call for more honest conversation.

• **The Cambodian antidepressant** — Hari tells the story of a Cambodian farmer who became depressed after a work accident. The village community's response — buying him a cow so he could farm from a wheelchair — resolved his depression. The lesson: sometimes the cure is to change the circumstances, not the brain chemistry.

• **Loneliness as epidemic** — Research on social isolation now shows it to be as harmful to physical health as smoking fifteen cigarettes a day. Hari explores why modern societies have systematically dismantled the structures that produced human connection.

• **Meaningful work** — Drawing on work reform experiments, Hari shows how workplaces that give employees genuine autonomy, mastery, and purpose show dramatically lower rates of depression and absenteeism.

• **Reconnection as cure** — The book's final third is constructive: how communities, cities, and individuals can rebuild the connections that protect against depression.

**Caveat:** Some of Hari's scientific claims have been contested by researchers. The book is best read as a provocative complement to — not a replacement for — clinical guidance.`,
    },
    {
      title: 'Self-Compassion',
      author: 'Kristin Neff',
      category: 'Self-Help',
      description: 'The proven power of being kind to yourself.',
      fullContent: `Kristin Neff, a pioneering researcher at the University of Texas, developed the science of self-compassion and shows in this book why treating ourselves with the same kindness we would offer a good friend is not self-indulgence — it is the foundation of psychological resilience.

**Key Insights:**

• **Three components of self-compassion** — Neff defines self-compassion as: (1) self-kindness rather than self-judgement; (2) recognition of common humanity rather than isolation; (3) mindfulness rather than over-identification with painful thoughts and feelings.

• **Self-compassion vs. self-esteem** — High self-esteem requires feeling better than others and is fragile under failure. Self-compassion requires only being kind to yourself and is available equally in success and failure. Research shows self-compassion predicts better mental health outcomes.

• **The inner critic** — Neff explains the evolutionary origins of our harsh internal voices and why they do not actually motivate us to improve — they trigger shame, which shuts down learning. Self-compassion activates the care system, which does motivate growth.

• **Fierce self-compassion** — A key distinction: self-compassion is not passive acceptance. "Fierce" self-compassion means saying no to situations that harm you, setting boundaries, and advocating for your own needs — from a place of care, not anger.

• **Self-compassion break** — Neff's central practice is a three-step pause: acknowledge you are suffering, remind yourself that suffering is part of the human experience, and offer yourself kindness in this moment. Even 30 seconds of this practice has measurable effects.

• **Research base** — The book is grounded in Neff's own peer-reviewed research and collaborations with clinical psychologists, showing that self-compassion improves motivation, reduces anxiety, and protects against depression and burnout.`,
    },
    {
      title: "Man's Search for Meaning",
      author: 'Viktor Frankl',
      category: 'Existential',
      description: "Finding purpose in life's challenges based on experiences in Nazi concentration camps.",
      fullContent: `One of the most important books of the twentieth century. Viktor Frankl, a Viennese psychiatrist, survived the Nazi concentration camps including Auschwitz and used his experiences to develop logotherapy — a form of psychotherapy centred on the human search for meaning.

**Key Insights:**

• **Everything can be taken but one thing** — Frankl's central insight is that even in the most dehumanising conditions imaginable, the last human freedom — the freedom to choose one's attitude toward suffering — cannot be taken away. "Between stimulus and response there is a space. In that space is our power to choose our response."

• **Meaning as the primary human drive** — Frankl disagreed with Freud (who saw pleasure as the primary drive) and Adler (who saw power). He argued that the search for meaning is the deepest human motivation, and that its frustration — what he called "existential vacuum" — produces depression, aggression, and addiction.

• **Three sources of meaning** — Frankl identified three pathways: (1) creating a work or doing a deed; (2) experiencing something or encountering someone — love; (3) the attitude we take toward unavoidable suffering.

• **The will to meaning** — Unlike optimism, which requires good circumstances, the will to meaning is available in any circumstance. This is why two prisoners in the same barrack could have utterly different psychological fates.

• **Sunday neurosis** — Frankl coined this term for the existential depression that descends when the week's busyness stops and people confront the emptiness they have been avoiding. Modern workaholism and smartphone compulsion may be contemporary versions of the same escape.

• **Logo therapy in practice** — The second half of the book outlines logotherapy's practical applications for anxiety, depression, and what Frankl called "noögenic neuroses" — suffering rooted not in psychology but in existential questions about purpose.

**Legacy:** This book has sold over sixteen million copies in over fifty languages. It remains one of the most frequently cited books by people who describe surviving their darkest moments.`,
    },
    {
      title: 'The Noonday Demon',
      author: 'Andrew Solomon',
      category: 'Depression',
      description: 'A compassionate exploration of depression, treatment, recovery, and the many ways people find help.',
      fullContent: `Andrew Solomon combines lived experience, clinical research, and interviews to explain depression without reducing it to a single cause.

**Key Insights:**

• **Depression is treatable** — Recovery may involve psychotherapy, medication, social support, lifestyle changes, or a combination chosen with qualified clinicians.

• **Seeking help is practical** — The book explains how to describe symptoms, ask questions, and keep looking when the first treatment is not the right fit.

• **Connection protects recovery** — Trusted people, peer support, and continuity of care can reduce isolation and help people notice warning signs early.

**Help pathway:** Persistent low mood, loss of interest, sleep changes, or thoughts of self-harm deserve professional assessment. In an emergency, use the Safety Center immediately.`,
    },
    {
      title: 'Maybe You Should Talk to Someone',
      author: 'Lori Gottlieb',
      category: 'Psychotherapy',
      description: 'An accessible look inside therapy from the perspectives of both therapist and client.',
      fullContent: `Psychotherapist Lori Gottlieb shows that therapy is a collaborative process rather than a place where an expert simply gives answers.

**Key Insights:**

• **Therapy creates perspective** — A skilled professional helps people notice patterns, test assumptions, and practise new responses.

• **The relationship matters** — Feeling safe, respected, and understood is an important part of effective care.

• **Change is gradual** — Small, repeated actions often matter more than dramatic breakthroughs.

**Help pathway:** Use the Professional Directory to compare Nigerian providers by specialty, city, language, and availability.`,
    },
    {
      title: 'The Gift of Therapy',
      author: 'Irvin D. Yalom',
      category: 'Psychology',
      description: 'Practical lessons about human connection, meaning, and the therapeutic relationship.',
      fullContent: `Psychiatrist Irvin Yalom presents therapy as a deeply human conversation grounded in attention, honesty, and evidence-informed care.

**Key Insights:**

• **The present moment matters** — What happens in relationships now can reveal patterns that affect wellbeing elsewhere.

• **Meaning supports resilience** — Exploring values, responsibility, loss, and purpose can help people make grounded choices.

• **Good care is collaborative** — People should be able to ask their provider about goals, methods, progress, and alternatives.

**Help pathway:** Prepare for an appointment by writing down your main concerns, how long they have lasted, and what you hope will change.`,
    },
    {
      title: 'Reasons to Stay Alive',
      author: 'Matt Haig',
      category: 'Hope & Recovery',
      description: 'A personal account of surviving depression and rebuilding a meaningful daily life.',
      fullContent: `Matt Haig describes severe depression and anxiety in direct, accessible language while emphasizing that intense states can change.

**Key Insights:**

• **A crisis is not a prediction** — The mind can make current pain feel permanent even when recovery remains possible.

• **Small anchors matter** — Food, sleep, movement, routine, people, and professional care can create enough stability for the next step.

• **Tell someone clearly** — Saying “I am not safe alone” or “I need help today” can make support easier to mobilise.

**Help pathway:** If you may harm yourself, do not rely on a book or app. Call 112/199, a RecenterHub emergency number, or a trusted contact now.`,
    },
    {
      title: 'An Unquiet Mind',
      author: 'Kay Redfield Jamison',
      category: 'Psychiatry',
      description: 'A psychiatrist’s account of living with bipolar disorder and accepting effective treatment.',
      fullContent: `Clinical psychologist and mood-disorder researcher Kay Redfield Jamison writes about mania, depression, treatment, and stigma.

**Key Insights:**

• **Symptoms need skilled assessment** — Major changes in sleep, energy, risk-taking, speech, or mood can require psychiatric evaluation.

• **Treatment decisions are individual** — Medication should be prescribed and monitored by qualified professionals, with benefits and side effects discussed openly.

• **Support improves continuity** — Trusted people can help notice relapse signs and encourage early care.

**Help pathway:** Use a mood tracker to record sleep, energy, mood, and major changes, then share the pattern with a psychiatrist or clinical psychologist.`,
    },
  ];

  const stories = [
    {
      title: 'From Darkness to Light',
      author: 'Sarah M.',
      category: 'Depression Recovery',
      excerpt: "After years of struggling with depression, I found hope through therapy and community support. My journey wasn't linear, but each small step forward mattered...",
      fullContent: `I remember the morning I decided I couldn't get out of bed anymore. Not wouldn't — couldn't. The duvet had become a kind of armour and the daylight coming through the curtains felt like an accusation. I was 29 years old, had a job I was good at, friends who cared about me, a life that looked fine from the outside. And I was disappearing.

Depression doesn't announce itself politely. It moves in slowly — a week of poor sleep, then two weeks of low motivation, then a month of feeling like you're watching your own life through frosted glass. By the time I recognised it for what it was, I had already missed three weeks of work and told so many lies about "stomach bugs" that I'd lost count.

The first person I told was my sister, Folake. I chose her partly because she lived four hours away and I thought the distance might soften the conversation. I rang her on a Tuesday afternoon, sat on the bathroom floor because it felt less exposed than the bedroom, and said: "I think something is seriously wrong with me." She didn't tell me to cheer up. She didn't ask me what I had to be sad about. She said, "Okay. Tell me what's happening." That sentence saved something in me.

My GP referred me to a community mental health service. The wait was six weeks. In that six weeks I did three things: I told one friend, I stopped pretending to be fine at work (my manager was kinder than I expected), and I started walking every morning — not because I believed it would help, but because my sister had read that it might and she was gently relentless.

Therapy began in October. My therapist, a quiet Nigerian woman named Dr. Adaeze, did not do what I expected. She did not immediately try to fix me. For the first three sessions, she mostly asked questions and listened with an attention I had never experienced. I found it unsettling. I kept waiting for the advice. Instead, she reflected back what she was hearing, and in that reflection I began to see things I hadn't known I thought.

I learned that my depression had roots I hadn't examined. A childhood spent being the "responsible one" in a family navigating financial stress. A habit of suppressing need because expressing it had never felt safe. A perfectionism that had driven achievement and slowly, quietly, driven me into the ground.

Recovery was not a line. There were weeks when I felt almost myself and weeks when I slid back. I still sometimes have bad days. But I have learned to call them bad days, not bad lives. I have learned that asking for help is not weakness — it is the first, bravest act of a person who wants to live fully. I am not fixed. I am learning. And most mornings now, I get out of bed and mean it.`,
    },
    {
      title: 'Breaking Free from Anxiety',
      author: 'James K.',
      category: 'Anxiety',
      excerpt: 'My journey from panic attacks to peace of mind taught me the power of mindfulness and the importance of seeking help...',
      fullContent: `The first panic attack happened in a supermarket. I was holding a tin of tomatoes, and suddenly — without warning, without any perceivable trigger — I was certain I was dying. My heart was racing, my hands were tingling, I couldn't breathe properly, and the fluorescent lights were too bright and the background music was too loud and every person in that aisle felt like a threat. I abandoned my trolley and walked out into the car park and sat on the kerb for forty minutes until the world came back.

I was 34. I was, by external measures, doing well: a business analyst in a company I respected, recently engaged, close to my family. I had always been "anxious by nature" — that was how my mother described it, not unkindly — but I had managed it. Or I thought I had. What I had actually done was build a life with invisible scaffolding: I avoided crowded places when I could, I always sat near exits, I rehearsed difficult conversations in my head until they no longer felt dangerous. I had mistaken control for calm.

After the supermarket, it happened again — on the Tube, at a work presentation, once in my own kitchen making coffee. Each attack was its own small catastrophe, and each one left a shadow. I started anticipating the attacks, which made them more likely. I began restricting my life — declining invitations, shortening journeys, finding reasons to work from home. My world was shrinking.

My fiancée, Clara, noticed before I fully admitted it to myself. One evening she said, gently but directly: "You're not okay. And I think you know you're not okay." She was right. I made a GP appointment the next morning.

My GP diagnosed panic disorder and referred me to a CBT therapist. She also offered medication, which I declined initially — I wanted to understand what was happening before I medicated it. (I say this without judgement; I later did try medication briefly and found it helpful for a period.)

CBT was hard at first. My therapist, a soft-spoken man named Marcus, asked me to keep a diary of my anxiety: when it arrived, what preceded it, what I thought in the moment, what I did in response. The patterns were humbling. My anxiety was not random — it clustered around situations where I felt observed or evaluated, where I might fail publicly, where escape felt impossible. I had been avoidant for so long that I no longer saw the avoidance.

The central technique Marcus used was exposure — gradual, deliberate, voluntary confrontation with feared situations. We built a hierarchy, starting with things that produced mild anxiety (answering an unexpected phone call) and moving slowly toward things that had been paralyzing me (the Tube at rush hour). He taught me to stay with the discomfort rather than flee it, and to notice — each time — that the catastrophe did not materialise.

He also taught me mindfulness: not as a spiritual practice but as an attentional skill. The instruction was simple and the practice was difficult. When anxiety arose, instead of fighting it or fleeing it, I was to notice it. To describe it as sensation rather than meaning: "There is tingling in my hands. My heart is beating faster. I am feeling afraid." The naming reduced the power. The fear became an experience rather than a verdict.

I have not had a panic attack in two years. My world is large again. I still feel anxious sometimes — in job interviews, in conflicts, in crowded trains. But anxious is not the same as broken. It is the same as human.`,
    },
    {
      title: 'Healing After Loss',
      author: 'Maria L.',
      category: 'Grief',
      excerpt: "When I lost my partner, I thought I'd never smile again. Here's how I found joy again while honouring my grief...",
      fullContent: `Kofi died on a Wednesday. He had been ill for eleven months — a glioblastoma, the word the oncologist had used, a word so clinical it had felt like an insult when she said it — but his death still arrived like something impossible. You prepare, and then you are not prepared. You understand intellectually that the person you love most in the world will stop existing, and then they stop existing, and the understanding shatters.

We had been together for sixteen years. We had argued about the same things for sixteen years and made up in the same way every time and known each other's sleep sounds and food preferences and fears. He knew I cried at adverts. I knew he hummed when he was nervous. These are the things grief catalogues obsessively.

The first month I do not clearly remember. My sister moved into our — my — flat. Friends brought food. I signed documents I couldn't read properly. I sat through a funeral I had helped arrange and felt entirely absent from my own body. People said things. I am told I responded appropriately. I have no memory of this.

Grief, I discovered, does not move through stages the way the popular models suggest. It does not proceed tidily from denial to acceptance. It circles. It returns to places you thought you'd left. I would have weeks of what felt like emergence — returning to work, cooking for myself, even laughing occasionally — followed by a morning when I couldn't get dressed because a particular angle of winter light looked like his kitchen on a Sunday.

The thing that helped most, unexpectedly, was a grief support group at my local hospice. I had resisted it for months. I am a private person. I did not want to cry in front of strangers. What I found instead was something I had not anticipated: the particular comfort of people who are not trying to fix you. Everyone in that room had lost someone essential. No one tried to hurry me. No one told me I should be further along. A woman named Gertrude, who had lost her husband of forty years, told me: "There is no wrong way to do this. There is only doing it."

I also started seeing a grief counsellor, a gentle man who helped me understand that grief is not the problem to be solved but the evidence of love. The pain is not in opposition to the love — it is continuous with it. This reframe did not make grief smaller, but it made it less frightening. I stopped feeling like something was wrong with me for still missing Kofi every day. Of course I missed him. I had loved him for sixteen years.

I will not say I am healed. Healing implies a return to a prior state, and there is no prior state. I am different now. I carry a loss that is also a history, a relationship that ended and did not end. I smile again — genuinely, often. I cooked his favourite recipe last month, for the first time since he died, and I cried halfway through and finished making it and ate it at the table where we used to sit and told him what I thought of it, out loud, because I think he would have liked that.

Grief is not a problem with a solution. It is a person you loved, asking to be remembered.`,
    },
    {
      title: 'Overcoming PTSD',
      author: 'David R.',
      category: 'Trauma',
      excerpt: 'My experience with PTSD and how I learned to reclaim my life through therapy, medication, and community support...',
      fullContent: `I served for eight years. I am not going to describe what I experienced in detail — partly because it is mine, and partly because the specifics are not the point. The point is what came after.

PTSD does not feel like remembering. It feels like being there, repeatedly, without warning, without consent. The clinical word is "intrusion" — unwanted re-experiencing of a traumatic event. What it actually is, is your nervous system repeating an emergency over and over because it never received the signal that the emergency ended. I would be in a supermarket, or driving, or trying to sleep, and I would be somewhere else. My heart rate would spike. I would sweat. I would feel the particular physical weight of specific moments that I had no intention of revisiting.

I didn't seek help for three years. This is common and I say it without shame, because the culture I came from — military, working-class, northern — treated emotional difficulty as a form of weakness. I self-medicated, which is also common. For a period I was managing a significant alcohol dependency alongside everything else.

The turning point was a conversation with a veteran I'd known since training. He had been in therapy for a year. He told me what I had privately suspected: that what I was experiencing had a name, had treatments with evidence behind them, and was not a character deficit. He said, "You wouldn't tell someone with a broken leg to walk it off." I had heard versions of this before. For reasons I cannot entirely explain, hearing it from him, in that context, changed something.

I accessed support through a veterans' mental health charity. My therapist, Dr. Priyanka, was calm and precise and did not flinch. She used EMDR — Eye Movement Desensitisation and Reprocessing — which I was sceptical about. The mechanism sounds implausible: bilateral eye movement while holding traumatic memories in mind, to facilitate the brain's natural processing of those memories. I tried it because I was out of options.

I cannot fully explain how it works, because I don't entirely know. What I can say is that after eight EMDR sessions, the quality of the intrusions changed. They became more like memories — things that had happened, painful and real, rather than things that were happening. The volume turned down. Not off. Down.

I also take medication — an SSRI that my psychiatrist described as "reducing the alarm sensitivity," which seemed like a reasonable way to describe what it does. It does not make me numb. It makes the baseline lower, which gives me more capacity to do the other work.

The other work includes a peer support group for veterans — eight of us, monthly, run by a facilitator who is also a veteran. Community is not therapy. But it is its own kind of medicine. Being known by people who have some version of your experience, without having to explain everything from the beginning, is a particular relief that I had not anticipated.

I am not the person I was before. That person is not coming back. I am the person who has learned to live with what happened, to carry it without being crushed by it, to have days — many of them, now — when I am present rather than somewhere else. This is recovery: not erasure, but coexistence. Not forgetting, but continuing.`,
    },
    {
      title: "A Mother's Journey",
      author: 'Jennifer T.',
      category: 'Postpartum',
      excerpt: 'Navigating postpartum depression while caring for my newborn taught me that asking for help is strength, not weakness...',
      fullContent: `Everyone tells you that becoming a mother will be the most joyful experience of your life. What they don't say — what I wasn't told — is that for some of us, it begins with a darkness so complete that the word "joy" feels like it belongs to a different species.

My daughter, Amara, was born in November. She was healthy, loud, beautiful. I was not okay.

I had read about postpartum depression before the birth. I thought I understood it: sadness, difficulty bonding, tearfulness. What I was not prepared for was the intrusive thoughts. The sudden, violent images that appeared unbidden — of Amara falling, being dropped, being hurt — that arrived with no warning and left me shaking and convinced, in those moments, that I was a monster. I did not know that these thoughts are a recognised symptom of postpartum OCD and postpartum depression, that they come from the same hyperactivated protective mechanisms that make new parents vigilant, and that the horror you feel at these thoughts is evidence that you would never act on them.

I thought I was dangerous. I told no one.

For six weeks I managed alone, or tried to. My husband, Tosin, saw that something was wrong but didn't have the language for it. My mother visited and told me the tiredness was normal. I nodded. Inside I was in a different emergency entirely.

What broke the silence was my GP appointment at six weeks. She asked me how I was doing — not about the baby, about me. I said, reflexively, "Fine, just tired." She said, "And emotionally? Some new mothers find it very difficult." Something in the way she said it — without judgement, without alarm — made the truth possible. "I'm not okay," I said. "I'm having thoughts I'm frightened of." She listened for twenty minutes. She explained intrusive thoughts with a clarity that saved me. She referred me to a specialist perinatal mental health team that same day.

Treatment included CBT tailored to postpartum anxiety and OCD, and a low-dose SSRI that my psychiatrist confirmed was safe with breastfeeding. Within three weeks I began to feel the floor returning under my feet.

What I want other mothers to know: intrusive thoughts in the postpartum period are common and are not a sign of what you will do. They are a sign of how much you care. There is a difference between a thought and an intention, and your distress at the thought is the evidence of that difference.

Asking for help was the hardest and best thing I have ever done. Amara is two now. She is hilarious and opinionated and obsessed with crows. I am, most days, genuinely happy. Both things are true because one thing happened first: I told the truth to one person who knew what to do with it.`,
    },
  ];

  const poems = [
    {
      title: 'Invictus',
      author: 'William Ernest Henley',
      year: '1875',
      theme: 'Strength',
      excerpt: 'Out of the night that covers me, black as the pit from pole to pole, I thank whatever gods may be for my unconquerable soul...',
      fullContent: `Out of the night that covers me,
Black as the pit from pole to pole,
I thank whatever gods may be
For my unconquerable soul.

In the fell clutch of circumstance
I have not winced nor cried aloud.
Under the bludgeonings of chance
My head is bloody, but unbowed.

Beyond this place of wrath and tears
Looms but the Horror of the shade,
And yet the menace of the years
Finds and shall find me unafraid.

It matters not how strait the gate,
How charged with punishments the scroll,
I am the master of my fate,
I am the captain of my soul.

—William Ernest Henley (1875)

This poem was written while Henley was recovering from tuberculosis of the bone, having already lost one leg to the disease. He refused amputation of the second and survived, spending twenty months in a Victorian hospital. "Invictus" — Latin for "unconquered" — became one of history's most read poems of resilience. Nelson Mandela reportedly recited it to fellow prisoners on Robben Island.`,
      context: 'Public domain — written 1875',
    },
    {
      title: 'Hope is the Thing with Feathers',
      author: 'Emily Dickinson',
      year: 'c.1861',
      theme: 'Hope',
      excerpt: "Hope is the thing with feathers that perches in the soul, and sings the tune without the words, and never stops at all...",
      fullContent: `"Hope" is the thing with feathers —
That perches in the soul —
And sings the tune without the words —
And never stops — at all —

And sweetest — in the Gale — is heard —
And sore must be the storm —
That could abash the little Bird
That kept so many warm —

I've heard it in the chillest land —
And on the strangest Sea —
Yet — never — in Extremity,
It asked a crumb — of me.

—Emily Dickinson (c. 1861)

Emily Dickinson wrote nearly 1,800 poems during her lifetime, fewer than a dozen of which were published before her death. This poem, written during the American Civil War, is perhaps her most beloved. The extended metaphor of hope as a bird that sings without ceasing, even in storms, and asks nothing in return, has comforted readers through war, illness, and grief for more than 150 years. Dickinson herself lived with what modern readers might recognise as agoraphobia and depression, making the poem's hard-won optimism all the more remarkable.`,
      context: 'Public domain — written c.1861',
    },
    {
      title: 'The Guest House',
      author: 'Rumi (translated by Coleman Barks)',
      year: '13th century',
      theme: 'Acceptance',
      excerpt: 'This being human is a guest house. Every morning a new arrival. A joy, a depression, a meanness, some momentary awareness comes as an unexpected visitor...',
      fullContent: `This being human is a guest house.
Every morning a new arrival.

A joy, a depression, a meanness,
some momentary awareness comes
as an unexpected visitor.

Welcome and entertain them all!
Even if they're a crowd of sorrows,
who violently sweep your house
empty of its furniture,
still treat each guest honorably.
He may be clearing you out
for some new delight.

The dark thought, the shame, the malice,
meet them at the door laughing,
and invite them in.

Be grateful for whoever comes,
because each has been sent
as a guide from beyond.

—Jalāl al-Dīn Rūmī (13th century), translated by Coleman Barks

Rumi was a 13th-century Persian Sufi mystic and poet whose work, translated into dozens of languages, remains among the world's most widely read poetry. "The Guest House" is a meditation on radical acceptance — the practice of welcoming all emotional states rather than fighting them. It anticipates by seven centuries the central insight of acceptance-based therapies like ACT (Acceptance and Commitment Therapy): that resistance to difficult emotions amplifies them, while acceptance creates space for them to pass. Therapists often share this poem with clients who are struggling with the idea that they must eliminate rather than befriend their suffering.`,
      context: '13th century original; translation by Coleman Barks',
    },
    {
      title: 'Wild Geese',
      author: 'Mary Oliver',
      year: '1986',
      theme: 'Self-Compassion',
      excerpt: 'You do not have to be good. You do not have to walk on your knees for a hundred miles through the desert, repenting...',
      fullContent: `You do not have to be good.
You do not have to walk on your knees
for a hundred miles through the desert, repenting.
You only have to let the soft animal of your body
love what it loves.

Tell me about despair, yours, and I will tell you mine.
Meanwhile the world goes on.
Meanwhile the sun and the clear pebbles of the rain
are moving across the landscapes,
over the prairies and the deep trees,
the mountains and the rivers.
Meanwhile the wild geese, high in the clean blue air,
are heading home again.
Whoever you are, no matter how lonely,
the world offers itself to your imagination,
calls to you like the wild geese, harsh and exciting —
over and over announcing your place
in the family of things.

—Mary Oliver, Dream Work (1986)

Mary Oliver spent her life observing the natural world and finding in it mirrors for human experience. "Wild Geese" is one of the most shared poems in therapeutic settings because its opening lines — "You do not have to be good" — offer radical permission to those who are exhausted by self-criticism and perfectionism. Oliver's insight is that belonging is not earned through suffering or goodness, but is simply given — the world goes on, the geese fly, and you have a place in it regardless. Therapists working with shame, perfectionism, and depression frequently share this poem as a beginning.`,
      context: '© 1986 Mary Oliver — reproduced for therapeutic educational purposes',
    },
    {
      title: 'Still I Rise (excerpt)',
      author: 'Maya Angelou',
      year: '1978',
      theme: 'Resilience',
      excerpt: "You may write me down in history with your bitter, twisted lies, you may trod me in the very dirt, but still, like dust, I'll rise...",
      fullContent: `You may write me down in history
With your bitter, twisted lies,
You may trod me in the very dirt
But still, like dust, I'll rise.

Does my sassiness upset you?
Why are you beset with gloom?
'Cause I walk like I've got oil wells
Pumping in my living room.

Just like moons and like suns,
With the certainty of tides,
Just like hopes springing high,
Still I'll rise.

Out of the huts of history's shame
I rise
Up from a past that's rooted in pain
I rise
I'm a black ocean, leaping and wide,
Welling and swelling I bear in the tide.

Leaving behind nights of terror and fear
I rise
Into a daybreak that's wondrously clear
I rise
Bringing the gifts that my ancestors gave,
I am the dream and the hope of the slave.
I rise
I rise
I rise.

—Maya Angelou, And Still I Rise (1978)

Maya Angelou wrote this poem as an act of defiance against historical oppression and personal trauma. She survived childhood trauma, racism, and poverty to become one of the most celebrated writers and voices of the twentieth century. "Still I Rise" has been read at funerals and protests, at therapy sessions and graduations, by people who needed to remember that survival is not passive — it is a declaration. The poem is particularly resonant for communities who have faced systemic injustice, offering words for resilience that is both personal and collective.`,
      context: '© 1978 Maya Angelou — excerpt for therapeutic educational purposes',
    },
  ];

  const songs = [
    {
      title: 'Fight Song',
      artist: 'Rachel Platten',
      category: 'Empowerment',
      theme: 'Taking back your life and fighting for yourself',
    },
    {
      title: 'Brave',
      artist: 'Sara Bareilles',
      category: 'Courage',
      theme: 'Speaking your truth and being authentic',
    },
    {
      title: "Stronger (What Doesn't Kill You)",
      artist: 'Kelly Clarkson',
      category: 'Resilience',
      theme: 'Overcoming challenges and becoming stronger',
    },
    {
      title: 'Beautiful',
      artist: 'Christina Aguilera',
      category: 'Self-Worth',
      theme: 'Embracing your beauty and worth despite what others say',
    },
    {
      title: 'Unwritten',
      artist: 'Natasha Bedingfield',
      category: 'Hope',
      theme: 'New beginnings and endless possibilities',
    },
    {
      title: 'Shake It Out',
      artist: 'Florence + The Machine',
      category: 'Letting Go',
      theme: 'Releasing the past and moving forward',
    },
  ];

  const videos = [
    { title: 'Understanding Depression', source: 'RecenterHub Learning', duration: '8 min', description: 'Recognise common signs, understand when symptoms need assessment, and learn how treatment can help.' },
    { title: 'What to Expect in Therapy', source: 'RecenterHub Learning', duration: '6 min', description: 'A simple guide to choosing a provider, setting goals, and preparing for a first session.' },
    { title: 'Grounding During Anxiety', source: 'RecenterHub Learning', duration: '5 min', description: 'Follow a practical five-senses grounding exercise for moments of overwhelm.' },
    { title: 'Supporting Someone in Crisis', source: 'RecenterHub Learning', duration: '9 min', description: 'Learn how to listen, ask directly about safety, and connect someone to urgent help in Nigeria.' },
  ];

  const audioResources = [
    { title: 'Five-Minute Breathing Reset', duration: '5 min', category: 'Breathing', description: 'A paced breathing guide to settle the body and refocus attention.' },
    { title: 'Body Scan for Sleep', duration: '12 min', category: 'Relaxation', description: 'A gentle body scan for releasing tension before rest.' },
    { title: 'Self-Compassion Pause', duration: '7 min', category: 'Meditation', description: 'A short reflection for responding to difficult emotions with less self-criticism.' },
    { title: 'Preparing to Ask for Help', duration: '6 min', category: 'Support', description: 'Prompts to help you explain what is happening to a trusted person or professional.' },
  ];

  const toggleComplete = (id: number) => {
    if (completedExercises.includes(id)) {
      setCompletedExercises(completedExercises.filter(ex => ex !== id));
    } else {
      setCompletedExercises([...completedExercises, id]);
    }
  };

  const toggleExpanded = (id: number) => {
    setExpandedExercise(expandedExercise === id ? null : id);
  };

  const openReader = (item: any, type: 'book' | 'story' | 'poem') => {
    setReadingItem(item);
    setReadingType(type);
  };

  const closeReader = () => {
    setReadingItem(null);
    setReadingType(null);
  };

  return (
    <div className="max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl text-gray-900 mb-2">Mental Health Resources</h1>
        <p className="text-gray-600">
          Explore curated content and exercises tailored to support your mental wellness journey
        </p>
      </div>

      {/* Category Tabs */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 mb-6">
        <div className="flex overflow-x-auto">
          <TabButton active={activeTab === 'exercises'} onClick={() => setActiveTab('exercises')} icon={<Activity className="w-4 h-4" />} label="Daily Exercises" />
          <TabButton active={activeTab === 'books'} onClick={() => setActiveTab('books')} icon={<BookOpen className="w-4 h-4" />} label="Books" />
          <TabButton active={activeTab === 'stories'} onClick={() => setActiveTab('stories')} icon={<FileText className="w-4 h-4" />} label="Real Stories" />
          <TabButton active={activeTab === 'poems'} onClick={() => setActiveTab('poems')} icon={<Heart className="w-4 h-4" />} label="Poems" />
          <TabButton active={activeTab === 'songs'} onClick={() => setActiveTab('songs')} icon={<Music className="w-4 h-4" />} label="Songs" />
          <TabButton active={activeTab === 'videos'} onClick={() => setActiveTab('videos')} icon={<Video className="w-4 h-4" />} label="Videos" />
          <TabButton active={activeTab === 'audio'} onClick={() => setActiveTab('audio')} icon={<Headphones className="w-4 h-4" />} label="Audio" />
          <TabButton active={activeTab === 'journaling'} onClick={() => setActiveTab('journaling')} icon={<PenLine className="w-4 h-4" />} label="Guided Journaling" />
        </div>
      </div>

      {/* Content Area */}
      <div className="space-y-4">
        {activeTab === 'exercises' && (
          <div>
            {completedExercises.length > 0 && (
              <div className="bg-gradient-to-r from-green-500 to-teal-600 rounded-xl p-6 text-white mb-6">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h2 className="text-xl mb-1">Your Progress</h2>
                    <p className="text-green-100">Keep building healthy habits!</p>
                  </div>
                  <div className="text-right">
                    <div className="text-4xl mb-1">{Math.round((completedExercises.length / exercises.length) * 100)}%</div>
                    <div className="text-sm text-green-100">{completedExercises.length} of {exercises.length} completed</div>
                  </div>
                </div>
                <div className="w-full bg-green-400 rounded-full h-3">
                  <div className="bg-white h-3 rounded-full transition-all" style={{ width: `${(completedExercises.length / exercises.length) * 100}%` }} />
                </div>
              </div>
            )}
            <div className="space-y-4">
              {exercises.map((exercise) => (
                <ExerciseCard
                  key={exercise.id}
                  exercise={exercise}
                  completed={completedExercises.includes(exercise.id)}
                  expanded={expandedExercise === exercise.id}
                  onToggle={() => toggleComplete(exercise.id)}
                  onExpand={() => toggleExpanded(exercise.id)}
                />
              ))}
            </div>
          </div>
        )}

        {activeTab === 'books' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {books.map((book, idx) => (
              <div key={idx} className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow flex flex-col">
                <div className="flex items-start space-x-4 flex-1">
                  <div className="w-16 h-20 bg-gradient-to-br from-purple-400 to-indigo-600 rounded flex items-center justify-center flex-shrink-0">
                    <BookOpen className="w-8 h-8 text-white" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-lg text-gray-900 mb-1">{book.title}</h3>
                    <p className="text-sm text-gray-600 mb-2">by {book.author}</p>
                    <p className="text-sm text-gray-600 mb-3">{book.description}</p>
                    <span className="text-xs bg-purple-50 text-purple-700 px-2 py-1 rounded">{book.category}</span>
                  </div>
                </div>
                <button
                  onClick={() => openReader(book, 'book')}
                  className="mt-4 w-full py-2.5 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 transition-colors"
                >
                  Read Full Summary →
                </button>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'stories' && (
          <div className="space-y-4">
            {stories.map((story, idx) => (
              <div key={idx} className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="text-lg text-gray-900 mb-1">{story.title}</h3>
                    <p className="text-sm text-gray-600">by {story.author}</p>
                  </div>
                  <span className="text-xs bg-green-50 text-green-700 px-3 py-1 rounded flex-shrink-0">{story.category}</span>
                </div>
                <p className="text-sm text-gray-700 mb-4 italic">{story.excerpt}</p>
                <button
                  onClick={() => openReader(story, 'story')}
                  className="text-sm text-indigo-600 hover:text-indigo-700 font-medium"
                >
                  Read Full Story →
                </button>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'poems' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {poems.map((poem, idx) => (
              <div key={idx} className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow flex flex-col">
                <div className="mb-4 flex-1">
                  <h3 className="text-lg text-gray-900 mb-1">{poem.title}</h3>
                  <p className="text-sm text-gray-600 mb-0.5">by {poem.author}</p>
                  <p className="text-xs text-gray-400 mb-3">{poem.year}</p>
                  <div className="bg-gray-50 rounded-lg p-4 mb-4">
                    <p className="text-sm text-gray-700 italic">{poem.excerpt}</p>
                  </div>
                  <span className="text-xs bg-rose-50 text-rose-700 px-2 py-1 rounded">{poem.theme}</span>
                </div>
                <button
                  onClick={() => openReader(poem, 'poem')}
                  className="mt-4 w-full py-2.5 bg-rose-600 text-white text-sm font-medium rounded-lg hover:bg-rose-700 transition-colors"
                >
                  Read Full Poem →
                </button>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'songs' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {songs.map((song, idx) => (
              <div key={idx} className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
                <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center mb-4">
                  <Music className="w-6 h-6 text-purple-600" />
                </div>
                <h3 className="text-lg text-gray-900 mb-1">{song.title}</h3>
                <p className="text-sm text-gray-600 mb-3">by {song.artist}</p>
                <p className="text-sm text-gray-700 mb-4">{song.theme}</p>
                <div className="flex items-center justify-between">
                  <span className="text-xs bg-purple-50 text-purple-700 px-2 py-1 rounded">{song.category}</span>
                  <span className="text-xs text-gray-400">Search on Spotify / YouTube</span>
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'videos' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {videos.map((video) => (
              <div key={video.title} className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
                <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mb-4">
                  <Video className="w-6 h-6 text-blue-700" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900">{video.title}</h3>
                <p className="text-xs text-gray-500 mt-1">{video.source} · {video.duration}</p>
                <p className="text-sm text-gray-700 mt-3">{video.description}</p>
                <span className="inline-block mt-4 text-xs bg-blue-50 text-blue-700 px-3 py-1 rounded-full">Educational video guide</span>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'audio' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {audioResources.map((audio) => (
              <div key={audio.title} className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-emerald-100 rounded-full flex items-center justify-center flex-shrink-0">
                    <Headphones className="w-6 h-6 text-emerald-700" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">{audio.title}</h3>
                    <p className="text-xs text-gray-500 mt-1">{audio.category} · {audio.duration}</p>
                    <p className="text-sm text-gray-700 mt-3">{audio.description}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'journaling' && <GuidedJournaling />}
      </div>

      {/* Full Content Reader Modal */}
      {readingItem && readingType && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4" onClick={closeReader}>
          <div
            className="bg-white rounded-t-2xl sm:rounded-2xl w-full sm:max-w-2xl max-h-[90vh] flex flex-col shadow-2xl"
            onClick={e => e.stopPropagation()}
          >
            {/* Modal header */}
            <div className="flex items-start justify-between gap-3 p-5 border-b border-gray-100 flex-shrink-0">
              <div>
                <h2 className="text-lg font-bold text-gray-900 leading-snug">{readingItem.title}</h2>
                <p className="text-sm text-gray-500 mt-0.5">
                  by {readingItem.author}
                  {readingItem.year && <span className="ml-2 text-gray-400">· {readingItem.year}</span>}
                </p>
              </div>
              <button onClick={closeReader} className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors flex-shrink-0">
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>

            {/* Scrollable content */}
            <div className="overflow-y-auto flex-1 p-5">
              {readingType === 'poem' ? (
                <div>
                  <pre className="whitespace-pre-wrap font-serif text-gray-800 text-base leading-loose">
                    {readingItem.fullContent}
                  </pre>
                  {readingItem.context && (
                    <p className="mt-4 text-xs text-gray-400 border-t border-gray-100 pt-4">{readingItem.context}</p>
                  )}
                </div>
              ) : readingType === 'story' ? (
                <div className="prose prose-sm max-w-none">
                  {readingItem.fullContent.split('\n\n').map((para: string, i: number) => (
                    <p key={i} className="text-gray-800 leading-relaxed mb-4 last:mb-0">{para}</p>
                  ))}
                </div>
              ) : (
                <div className="space-y-4">
                  {readingItem.fullContent.split('\n\n').map((para: string, i: number) => {
                    if (para.startsWith('**') && para.endsWith('**')) {
                      return <h3 key={i} className="text-base font-bold text-gray-900 mt-2">{para.replace(/\*\*/g, '')}</h3>;
                    }
                    if (para.startsWith('• **')) {
                      return (
                        <div key={i} className="space-y-1">
                          {para.split('\n').map((line, j) => {
                            const match = line.match(/^• \*\*(.+?)\*\* — (.+)$/);
                            if (match) {
                              return (
                                <div key={j} className="flex gap-2 items-start">
                                  <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full mt-2 flex-shrink-0" />
                                  <p className="text-sm text-gray-700 leading-relaxed"><strong className="text-gray-900">{match[1]}</strong> — {match[2]}</p>
                                </div>
                              );
                            }
                            return <p key={j} className="text-sm text-gray-700 leading-relaxed">{line}</p>;
                          })}
                        </div>
                      );
                    }
                    return <p key={i} className="text-gray-800 leading-relaxed text-sm">{para}</p>;
                  })}
                </div>
              )}
            </div>

            {/* Close button */}
            <div className="p-4 border-t border-gray-100 flex-shrink-0">
              <button
                onClick={closeReader}
                className="w-full py-2.5 border border-gray-200 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function TabButton({ active, onClick, icon, label }: { active: boolean; onClick: () => void; icon: React.ReactNode; label: string }) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center space-x-2 px-6 py-4 border-b-2 transition-colors whitespace-nowrap ${
        active ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-gray-600 hover:text-gray-900'
      }`}
    >
      {icon}
      <span className="text-sm">{label}</span>
    </button>
  );
}

function ExerciseCard({ exercise, completed, expanded, onToggle, onExpand }: {
  exercise: any; completed: boolean; expanded: boolean; onToggle: () => void; onExpand: () => void;
}) {
  const difficultyColors: Record<string, string> = {
    Easy: 'bg-green-100 text-green-700',
    Medium: 'bg-yellow-100 text-yellow-700',
    Hard: 'bg-red-100 text-red-700',
  };

  return (
    <div className={`bg-white rounded-xl shadow-sm border-2 p-6 transition-all ${completed ? 'border-green-500 bg-green-50' : 'border-gray-200'}`}>
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1">
          <div className="flex items-center space-x-3 mb-2">
            <h3 className="text-lg text-gray-900">{exercise.title}</h3>
            <button
              onClick={onToggle}
              className={`flex-shrink-0 w-6 h-6 rounded border-2 flex items-center justify-center transition-colors ${
                completed ? 'bg-green-500 border-green-500' : 'border-gray-300 hover:border-green-500'
              }`}
            >
              {completed && <Check className="w-4 h-4 text-white" />}
            </button>
          </div>
          <p className="text-sm text-gray-600 mb-3">{exercise.description}</p>
          <div className="flex items-center space-x-2 mb-3">
            <div className="flex items-center space-x-1 text-sm text-gray-600">
              <Clock className="w-4 h-4" />
              <span>{exercise.duration}</span>
            </div>
            <span className={`text-xs px-2 py-1 rounded ${difficultyColors[exercise.difficulty]}`}>{exercise.difficulty}</span>
            <span className="text-xs bg-indigo-50 text-indigo-700 px-2 py-1 rounded">{exercise.category}</span>
          </div>
          <div className="flex items-start space-x-2 bg-gray-50 rounded-lg p-3 mb-3">
            <Target className="w-4 h-4 text-indigo-600 mt-0.5 flex-shrink-0" />
            <p className="text-xs text-gray-700"><strong>Benefits:</strong> {exercise.benefits}</p>
          </div>
        </div>
      </div>
      <div>
        <button
          onClick={onExpand}
          className="w-full flex items-center justify-between px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors mb-3"
        >
          <span className="text-sm text-gray-700">{expanded ? 'Hide Instructions' : 'Show Step-by-Step Instructions'}</span>
          {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>
        {expanded && (
          <div className="bg-indigo-50 rounded-lg p-4 mb-3">
            <h4 className="text-sm text-indigo-900 mb-3">Step-by-Step Guide:</h4>
            <ol className="space-y-2">
              {exercise.steps.map((step: string, idx: number) => (
                <li key={idx} className="flex items-start space-x-3">
                  <span className="flex-shrink-0 w-6 h-6 bg-indigo-600 text-white rounded-full flex items-center justify-center text-xs">{idx + 1}</span>
                  <span className="text-sm text-gray-700 pt-0.5">{step}</span>
                </li>
              ))}
            </ol>
          </div>
        )}
      </div>
      <button
        onClick={onToggle}
        className={`w-full py-3 rounded-lg transition-colors ${completed ? 'bg-green-500 text-white hover:bg-green-600' : 'bg-indigo-600 text-white hover:bg-indigo-700'}`}
      >
        {completed ? 'Completed ✓' : 'Mark as Complete'}
      </button>
    </div>
  );
}
