import { pipeline, env } from '@huggingface/transformers';
import { classifySession } from '../ml/clustering';
import { Project, WorkSession } from '../data/types';

env.allowLocalModels = true;

type DescType = 'explicit' | 'implicit' | 'generic' | 'novel';
type Decision = 'assign' | 'ambiguous' | 'novel';

interface BenchmarkCase {
  desc: string;
  project: string;
  type: DescType;
  expectedDecision: Decision;
}

const BENCHMARK_SESSIONS: BenchmarkCase[] = [
  { desc: "Testing FortyGuard temperature API", project: "FortyGuard", type: 'explicit', expectedDecision: 'assign' },
  { desc: "Debugging heat endpoint", project: "FortyGuard", type: 'implicit', expectedDecision: 'assign' },
  { desc: "Fixing backend", project: "FortyGuard", type: 'generic', expectedDecision: 'ambiguous' },
  { desc: "Updating the thermal map UI", project: "FortyGuard", type: 'implicit', expectedDecision: 'assign' },
  { desc: "Deploying new temperature limits to production", project: "FortyGuard", type: 'implicit', expectedDecision: 'assign' },
  { desc: "San Jose parcel analysis", project: "FortyGuard", type: 'implicit', expectedDecision: 'assign' },
  { desc: "Heat API integration tests", project: "FortyGuard", type: 'implicit', expectedDecision: 'assign' },
  
  { desc: "Training NN for crop prediction", project: "Kaggriculture", type: 'implicit', expectedDecision: 'assign' },
  { desc: "Kaggriculture model baseline", project: "Kaggriculture", type: 'explicit', expectedDecision: 'assign' },
  { desc: "Cross validation on dataset", project: "Kaggriculture", type: 'implicit', expectedDecision: 'assign' },
  { desc: "Improving kaggle kernel", project: "Kaggriculture", type: 'implicit', expectedDecision: 'assign' },
  
  { desc: "Anki flashcards review", project: "Chinese", type: 'implicit', expectedDecision: 'assign' },
  { desc: "Practicing vocabulary", project: "Chinese", type: 'implicit', expectedDecision: 'assign' },
  
  { desc: "Improving the model", project: "Kaggriculture", type: 'generic', expectedDecision: 'ambiguous' },
  { desc: "Fixing the endpoint", project: "FortyGuard", type: 'generic', expectedDecision: 'ambiguous' },
  { desc: "Testing the backend API", project: "FortyGuard", type: 'generic', expectedDecision: 'ambiguous' },
  { desc: "Training the baseline model", project: "Kaggriculture", type: 'generic', expectedDecision: 'ambiguous' },
  
  { desc: "Updating my portfolio css", project: "Personal Website", type: 'novel', expectedDecision: 'novel' },
  { desc: "React component for resume", project: "Personal Website", type: 'novel', expectedDecision: 'assign' }, 
  
  { desc: "Filing taxes for 2025", project: "Admin", type: 'novel', expectedDecision: 'novel' },
];

async function runBenchmark() {
  console.log("Loading embedding model...");
  const extractor = await pipeline('feature-extraction', 'Xenova/all-MiniLM-L6-v2');
  
  const embeddings = [];
  for (const session of BENCHMARK_SESSIONS) {
    const output = await extractor(session.desc, { pooling: 'mean', normalize: true });
    embeddings.push(Array.from(output.data as Float32Array));
  }

  const projects: Project[] = [
    { id: 'p1', name: 'FortyGuard', createdAt: 0, updatedAt: 0, isUserNamed: true },
    { id: 'p2', name: 'Kaggriculture', createdAt: 0, updatedAt: 0, isUserNamed: true },
    { id: 'p3', name: 'Chinese', createdAt: 0, updatedAt: 0, isUserNamed: true },
  ];

  let historicalSessions: WorkSession[] = [];
  
  const metrics = {
    top1: 0,
    top2: 0,
    decisionQuality: {
      autoCorrect: 0,
      autoWrong: 0,
      correctlyAmbiguous: 0,
      incorrectlyAmbiguous: 0,
      correctlyNovel: 0,
      incorrectlyNovel: 0
    },
    byType: {} as Record<string, { total: number, correct: number }>
  };

  const confusionMatrix: Record<string, Record<string, number>> = {};

  console.log("\n--- PER-SESSION PREDICTIONS ---");

  for (let i = 0; i < BENCHMARK_SESSIONS.length; i++) {
    const target = BENCHMARK_SESSIONS[i];
    const emb = embeddings[i];

    const recentProjects = new Set<string>();
    historicalSessions.slice(-5).forEach(s => {
      if (s.projectId) recentProjects.add(s.projectId);
    });

    const res = classifySession(emb, target.desc, historicalSessions, projects, recentProjects);
    
    // Evaluate Decision
    let actualDecision: Decision = 'assign';
    if (res.reason.includes('Ambiguous')) actualDecision = 'ambiguous';
    if (res.reason.includes('Novel Work') || res.reason.includes('Alien Concept')) actualDecision = 'novel';

    let top1Name = res.alternatives[0] ? projects.find(p => p.id === res.alternatives[0].projectId)?.name || "Unknown" : "None";
    let top2Name = res.alternatives[1] ? projects.find(p => p.id === res.alternatives[1].projectId)?.name || "Unknown" : "None";

    // Update Top-1 / Top-2
    if (top1Name === target.project) metrics.top1++;
    if (top1Name === target.project || top2Name === target.project) metrics.top2++;

    // Confusion Matrix
    if (!confusionMatrix[target.project]) confusionMatrix[target.project] = {};
    const predictedProject = res.projectId ? projects.find(p => p.id === res.projectId)?.name || "Unknown" : (actualDecision === 'novel' ? 'Novel' : 'Ambiguous');
    confusionMatrix[target.project][predictedProject] = (confusionMatrix[target.project][predictedProject] || 0) + 1;

    // Decision Quality
    if (actualDecision === 'assign') {
      if (target.expectedDecision === 'assign' && top1Name === target.project) {
        metrics.decisionQuality.autoCorrect++;
      } else {
        metrics.decisionQuality.autoWrong++;
      }
    } else if (actualDecision === 'ambiguous') {
      if (target.expectedDecision === 'ambiguous') metrics.decisionQuality.correctlyAmbiguous++;
      else metrics.decisionQuality.incorrectlyAmbiguous++;
    } else if (actualDecision === 'novel') {
      if (target.expectedDecision === 'novel') metrics.decisionQuality.correctlyNovel++;
      else metrics.decisionQuality.incorrectlyNovel++;
    }

    // By Type
    if (!metrics.byType[target.type]) metrics.byType[target.type] = { total: 0, correct: 0 };
    metrics.byType[target.type].total++;
    if (actualDecision === target.expectedDecision && (actualDecision !== 'assign' || top1Name === target.project)) {
      metrics.byType[target.type].correct++;
    }

    // Log per-session
    console.log(`\nDescription: "${target.desc}"`);
    console.log(`Expected: ${target.project} (${target.expectedDecision})`);
    console.log(`Predicted: ${predictedProject} (${actualDecision})`);
    console.log(`Top candidates:`);
    res.alternatives.slice(0, 3).forEach(alt => {
      const pName = projects.find(p => p.id === alt.projectId)?.name || "Unknown";
      console.log(`  - ${pName.padEnd(15)} ${(alt.totalScore).toFixed(4)}`);
    });
    if (res.alternatives.length > 1) {
      console.log(`Margin: ${(res.alternatives[0].totalScore - res.alternatives[1].totalScore).toFixed(4)}`);
    }

    // Add to history assuming correct assignment as user would do
    let pid = projects.find(p => p.name === target.project)?.id;
    if (!pid) {
      pid = 'p' + (projects.length + 1);
      projects.push({ id: pid, name: target.project, createdAt: 0, updatedAt: 0, isUserNamed: true });
    }

    historicalSessions.push({
      id: 's' + i,
      description: target.desc,
      embedding: emb,
      projectId: pid,
      classificationStatus: 'assigned',
      classificationConfidence: 1.0,
      duration: 100,
      startTime: 0,
      endTime: 100,
      createdAt: 0,
      updatedAt: 0
    });
  }

  const total = BENCHMARK_SESSIONS.length;

  console.log("\n====================================");
  console.log("       BENCHMARK RESULTS            ");
  console.log("====================================\n");

  console.log("--- TOP-N ACCURACY ---");
  console.log(`Top-1 Accuracy: ${metrics.top1}/${total} (${((metrics.top1/total)*100).toFixed(1)}%)`);
  console.log(`Top-2 Accuracy: ${metrics.top2}/${total} (${((metrics.top2/total)*100).toFixed(1)}%)`);

  console.log("\n--- DECISION QUALITY ---");
  console.log(`Auto-correct:          ${metrics.decisionQuality.autoCorrect}`);
  console.log(`Auto-wrong:            ${metrics.decisionQuality.autoWrong}`);
  console.log(`Correctly ambiguous:   ${metrics.decisionQuality.correctlyAmbiguous}`);
  console.log(`Incorrectly ambiguous: ${metrics.decisionQuality.incorrectlyAmbiguous}`);
  console.log(`Correctly novel:       ${metrics.decisionQuality.correctlyNovel}`);
  console.log(`Incorrectly novel:     ${metrics.decisionQuality.incorrectlyNovel}`);

  console.log("\n--- ACCURACY BY DESCRIPTION TYPE ---");
  for (const [type, data] of Object.entries(metrics.byType)) {
    console.log(`${type.padEnd(10)}: ${data.correct}/${data.total} (${((data.correct/data.total)*100).toFixed(1)}%)`);
  }

  console.log("\n--- CONFUSION MATRIX ---");
  const allProjects = Array.from(new Set(BENCHMARK_SESSIONS.map(s => s.project)));
  const header = "".padEnd(15) + allProjects.map(p => p.substring(0,6).padEnd(8)).join("") + "Ambigu  Novel";
  console.log(header);
  
  for (const expected of allProjects) {
    let row = expected.substring(0, 14).padEnd(15);
    for (const predicted of allProjects) {
      const count = confusionMatrix[expected]?.[predicted] || 0;
      row += count.toString().padEnd(8);
    }
    row += (confusionMatrix[expected]?.['Ambiguous'] || 0).toString().padEnd(8);
    row += (confusionMatrix[expected]?.['Novel'] || 0).toString().padEnd(8);
    console.log(row);
  }
  console.log("\n====================================");
}

runBenchmark().catch(console.error);
