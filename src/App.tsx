import React, { useState, useEffect, useRef } from 'react';
import { 
  Send, 
  Settings, 
  Play, 
  RefreshCw, 
  MessageSquare, 
  AlertCircle, 
  ChevronDown, 
  User, 
  Download, 
  Copy, 
  Check, 
  Sparkles, 
  Brain, 
  Sun, 
  Moon, 
  Share2, 
  Trash2,
  Info,
  ChevronRight,
  Heart,
  RotateCcw
} from 'lucide-react';

// Preset Scenarios
const PRESET_SCENARIOS = [
  {
    title: "1. 損壞借用物品 (同儕衝突)",
    description: "阿傑借了小明的絕版珍藏漫畫，但不小心在書頁上滴到了飲料，留下明顯的污漬。阿傑把漫畫還給小明時，還沒想好怎麼開口。小明翻開漫畫發現了污漬，非常生氣。",
    characters: [
      { 
        name: "阿傑", 
        background: "犯錯者。覺得很內疚，但又怕被罵，想要掩飾或者找借口說不是故意的。",
        emotions: { anger: 10, guilt: 80, anxiety: 75, calm: 35 }
      },
      { 
        name: "小明", 
        background: "受害者。非常珍惜這本漫畫，現在感到既心痛又生氣，覺得對方不尊重自己的物品。",
        emotions: { anger: 90, guilt: 0, anxiety: 30, calm: 10 }
      },
      { 
        name: "班長", 
        background: "旁觀者/調解者。剛好路過看到兩人在爭執，希望能平息衝突，不希望同學感情破裂。",
        emotions: { anger: 10, guilt: 0, anxiety: 20, calm: 80 }
      }
    ],
    initialResolutionScore: 30
  },
  {
    title: "2. 報告擺爛搭便車 (校園分工)",
    description: "大學通識課的期末分組報告，小安負責統整資料，但小玲直到死線前一天晚上都沒交出她負責的部分。小安熬夜幫小玲做完了，隔天在討論室遇到小玲。",
    characters: [
      { 
        name: "小玲", 
        background: "犯錯者。最近社團很忙所以忘記了報告，覺得小安既然已經做完了，應該就沒事了吧，想裝傻混過去。",
        emotions: { anger: 15, guilt: 40, anxiety: 45, calm: 65 }
      },
      { 
        name: "小安", 
        background: "受害者。熬夜非常疲憊，覺得小玲極度不負責任，破壞了團隊合作的信任，現在滿腔怒火。",
        emotions: { anger: 95, guilt: 5, anxiety: 50, calm: 15 }
      },
      { 
        name: "助教", 
        background: "旁觀者/調解者。來關心各組報告進度，察覺到氣氛不對勁，試圖引導雙方好好溝通並釐清責任。",
        emotions: { anger: 5, guilt: 5, anxiety: 15, calm: 85 }
      }
    ],
    initialResolutionScore: 25
  },
  {
    title: "3. 偷吃冰箱食物 (家庭界線)",
    description: "妹妹特地排隊買了限量版的草莓蛋糕放在冰箱，並貼了名字。哥哥下班回家肚子餓，沒仔細看就順手拿去吃掉了。妹妹發現後崩潰大哭。",
    characters: [
      { 
        name: "哥哥", 
        background: "犯錯者。覺得只是一塊蛋糕而已，妹妹反應太大了吧，但也知道自己理虧，有點拉不下臉道歉。",
        emotions: { anger: 35, guilt: 50, anxiety: 25, calm: 55 }
      },
      { 
        name: "妹妹", 
        background: "受害者。那是期待已久的點心，覺得哥哥總是隨便拿自己的東西，沒有界線且不尊重人。",
        emotions: { anger: 85, guilt: 5, anxiety: 60, calm: 15 }
      },
      { 
        name: "媽媽", 
        background: "旁觀者/調解者。被吵鬧聲引來，希望兄妹可以互相理解，哥哥應該要賠償或道歉，妹妹也要冷靜。",
        emotions: { anger: 10, guilt: 10, anxiety: 30, calm: 75 }
      }
    ],
    initialResolutionScore: 35
  },
  {
    title: "4. 臨時取消約會 (社交承諾)",
    description: "小華和小莉約好週末要去聽演唱會，票都買好了。但小華在演唱會前兩小時突然傳訊息說因為臨時有工作不能去了，讓已經在現場的小莉非常錯愕。",
    characters: [
      { 
        name: "小華", 
        background: "犯錯者。老闆臨時交辦緊急任務，雖然覺得抱歉但認為工作比較重要，希望小莉能體諒。",
        emotions: { anger: 15, guilt: 65, anxiety: 55, calm: 50 }
      },
      { 
        name: "小莉", 
        background: "受害者。期待了很久的演唱會被打亂，覺得小華總是以工作為藉口，不在乎自己的感受。",
        emotions: { anger: 80, guilt: 10, anxiety: 45, calm: 20 }
      },
      { 
        name: "共同好友", 
        background: "旁觀者/調解者。小莉打電話來抱怨，好友試圖安撫小莉，同時也幫忙想辦法看能不能把票轉讓或尋找補救方案。",
        emotions: { anger: 5, guilt: 5, anxiety: 25, calm: 80 }
      }
    ],
    initialResolutionScore: 40
  },
  {
    title: "5. 溝通不良導致失誤 (職場/社團)",
    description: "社團舉辦大型迎新宿營，活動長交代器材長要租借發電機。但到了營地當天，卻發現發電機沒送到。兩人在營地當著大家的面吵了起來。",
    characters: [
      { 
        name: "器材長", 
        background: "犯錯者。以為活動長只是口頭提議，沒有正式確認時間，覺得是活動長指令不清楚，試圖推卸責任。",
        emotions: { anger: 60, guilt: 40, anxiety: 70, calm: 25 }
      },
      { 
        name: "活動長", 
        background: "受害者/負責人。營隊進度嚴重落後，覺得器材長辦事不牢靠，現在只想趕快解決問題並追究責任。",
        emotions: { anger: 90, guilt: 15, anxiety: 65, calm: 15 }
      },
      { 
        name: "總召", 
        background: "旁觀者/調解者。需要掌控大局，必須立刻制止爭吵，引導兩人先放下情緒，先想辦法弄到電源最重要。",
        emotions: { anger: 20, guilt: 10, anxiety: 40, calm: 75 }
      }
    ],
    initialResolutionScore: 20
  }
];

interface Character {
  name: string;
  background: string;
  emotions: {
    anger: number;
    guilt: number;
    anxiety: number;
    calm: number;
  };
}

interface ChatMessage {
  sender: string;
  text: string;
  type: 'system' | 'user' | 'ai';
  timestamp: string;
  analysis?: string;
  resolutionScoreAfter?: number;
}

interface CoachFeedback {
  summary: string;
  highlights: string[];
  suggestions: {
    original: string;
    suggested: string;
    reason: string;
  }[];
  selKeyTakeaway: string;
}

function cleanAndParseJSON(text: string) {
  let cleaned = text.trim();
  // Remove markdown code block wrappers if present (e.g. ```json ... ```)
  if (cleaned.startsWith("```")) {
    cleaned = cleaned.replace(/^```(?:json)?\s*\n?/i, "");
    cleaned = cleaned.replace(/\s*\n?```$/, "");
  }
  return JSON.parse(cleaned.trim());
}

export default function App() {
  // Theme & Settings
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [apiKey, setApiKey] = useState(() => localStorage.getItem('sel_gemini_api_key') || '');
  const [selectedModel, setSelectedModel] = useState(() => localStorage.getItem('sel_gemini_model') || 'gemini-3.5-flash');
  const [showSettings, setShowSettings] = useState(false);
  const [apiKeySaved, setApiKeySaved] = useState(false);

  // Scenario States
  const [selectedScenarioIndex, setSelectedScenarioIndex] = useState(0);
  const [scenarioDescription, setScenarioDescription] = useState(PRESET_SCENARIOS[0].description);
  const [characters, setCharacters] = useState<Character[]>(JSON.parse(JSON.stringify(PRESET_SCENARIOS[0].characters)));
  const [resolutionScore, setResolutionScore] = useState(PRESET_SCENARIOS[0].initialResolutionScore);
  const [lastAnalysis, setLastAnalysis] = useState<string>("系統已就緒，等待開始對話推演。");

  // Chat States
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const [userIntervention, setUserIntervention] = useState("");
  const [interventionSender, setInterventionSender] = useState(PRESET_SCENARIOS[0].characters[0].name);
  
  // Loading & UI States
  const [isLoading, setIsLoading] = useState(false);
  const [isCoachLoading, setIsCoachLoading] = useState(false);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const [coachFeedback, setCoachFeedback] = useState<CoachFeedback | null>(null);
  const [showCoachModal, setShowCoachModal] = useState(false);

  const chatEndRef = useRef<HTMLDivElement>(null);

  // Apply dark mode class
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  // Sync scenario changes
  useEffect(() => {
    const preset = PRESET_SCENARIOS[selectedScenarioIndex];
    setScenarioDescription(preset.description);
    setCharacters(JSON.parse(JSON.stringify(preset.characters)));
    setResolutionScore(preset.initialResolutionScore);
    setChatHistory([]);
    setInterventionSender(preset.characters[0].name);
    setLastAnalysis("情境已切換。請輸入 API Key 後點擊「推演下一步」或親自扮演角色發言。");
    setCoachFeedback(null);
  }, [selectedScenarioIndex]);

  // Scroll to bottom
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatHistory, isLoading]);

  // Handle saving API Key & Model
  const handleSaveApiKey = () => {
    localStorage.setItem('sel_gemini_api_key', apiKey);
    localStorage.setItem('sel_gemini_model', selectedModel);
    setApiKeySaved(true);
    setTimeout(() => setApiKeySaved(false), 2000);
  };

  // Handle character editing
  const handleCharacterChange = (index: number, field: keyof Character, value: any) => {
    const newCharacters = [...characters];
    if (field === 'emotions') {
      newCharacters[index].emotions = { ...newCharacters[index].emotions, ...value };
    } else {
      (newCharacters[index] as any)[field] = value;
    }
    setCharacters(newCharacters);
  };

  // Helper to get time
  const getFormattedTime = () => {
    const now = new Date();
    return now.toTimeString().split(' ')[0].substring(0, 5);
  };

  // Generate AI Response (Simulation Step)
  const generateAIResponse = async () => {
    if (!apiKey.trim()) {
      setChatHistory(prev => [...prev, {
        sender: "系統提示",
        text: "⚠️ 無法開始推演！請點擊右上角「設定」圖標，輸入您的 Google Gemini API Key。",
        type: "system",
        timestamp: getFormattedTime()
      }]);
      setShowSettings(true);
      return;
    }

    setIsLoading(true);

    try {
      const historyText = chatHistory.length === 0 
        ? "目前對話才剛開始，尚未有任何發言。" 
        : chatHistory.map(msg => `${msg.sender}: ${msg.text}`).join('\n');

      const prompt = `
你是一個「SEL 社會情緒學習 (Social Emotional Learning) 多角色模擬系統」的後端分析器。
請根據以下情境、角色設定與對話歷史，產生下一個最合適角色的發言，並評估所有角色的情緒變化與目前的衝突解決分數。

【情境設定】
${scenarioDescription}

【角色設定與當前情緒】
${characters.map((c, i) => `${i+1}. ${c.name} (${c.background}) 
   當前情緒：憤怒值:${c.emotions.anger}, 愧疚值:${c.emotions.guilt}, 焦慮值:${c.emotions.anxiety}, 冷靜值:${c.emotions.calm}`).join('\n')}

【目前的對話歷史】
${historyText}

【你的任務】
1. 選擇一位最適合在此刻發言的角色（可以是呼應前一句、或是被提及、或是打破沈默的角色）。
2. 以該角色的性格、動機與目前的情緒狀態，寫出一句真實的台詞（約 50-100 字）。台詞要符合口語、展現真實的情緒反應（例如：嘴硬、委屈、憤怒、冷靜調停等）。
3. 重新評估「所有三位角色」在這一輪對話之後的新情緒分數（0-100）。
4. 重新評估整體的「衝突解決指數 (resolutionScore)」(0-100)。0 代表衝突完全引爆或決裂，50 代表冷戰僵持，100 代表達成共識且彼此真誠諒解。
5. 寫一段簡短的「心理解析 (emotionalAnalysis)」（以旁觀輔導視角，說明為什麼發言者會這樣說，以及這對他人造成什麼情緒影響）。

【回覆格式規範】
請務必只回覆一個符合以下 JSON 格式的 JSON 字串，不要包含任何額外的 Markdown 標籤或說明文字：
{
  "character": "說話的角色姓名",
  "text": "角色說出的具體台詞內容",
  "emotions": {
    "角色1姓名": { "anger": 數字, "guilt": 數字, "anxiety": 數字, "calm": 數字 },
    "角色2姓名": { "anger": 數字, "guilt": 數字, "anxiety": 數字, "calm": 數字 },
    "角色3姓名": { "anger": 數字, "guilt": 數字, "anxiety": 數字, "calm": 數字 }
  },
  "resolutionScore": 數字,
  "emotionalAnalysis": "對這一輪互動的心理與情緒變化分析"
}
`;

      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${selectedModel}:generateContent?key=${apiKey}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: 0.75
          }
        })
      });

      if (!response.ok) {
        let errorMsg = `Gemini API 請求失敗，狀態碼: ${response.status}`;
        try {
          const errData = await response.json();
          if (errData.error?.message) {
            errorMsg += `\n詳細原因: ${errData.error.message}`;
          }
        } catch (_) {}
        throw new Error(errorMsg);
      }

      const data = await response.json();
      const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text;
      
      if (!rawText) throw new Error("API 未傳回有效的文字內容");

      const parsedData = cleanAndParseJSON(rawText);

      // Update state with AI response
      setChatHistory(prev => [...prev, {
        sender: parsedData.character,
        text: parsedData.text,
        type: 'ai',
        timestamp: getFormattedTime(),
        analysis: parsedData.emotionalAnalysis,
        resolutionScoreAfter: parsedData.resolutionScore
      }]);

      // Update resolution score & analysis
      setResolutionScore(parsedData.resolutionScore);
      setLastAnalysis(parsedData.emotionalAnalysis);

      // Update characters' emotions
      if (parsedData.emotions) {
        const updatedCharacters = characters.map(char => {
          if (parsedData.emotions[char.name]) {
            return {
              ...char,
              emotions: { ...char.emotions, ...parsedData.emotions[char.name] }
            };
          }
          return char;
        });
        setCharacters(updatedCharacters);
      }

    } catch (error: any) {
      console.error(error);
      setChatHistory(prev => [...prev, {
        sender: "系統提示",
        text: `❌ 發生錯誤：${error.message || '請確認 API 金鑰是否正確，或網路連線是否正常。'}`,
        type: "system",
        timestamp: getFormattedTime()
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  // Submit User Intervention
  const handleUserInterventionSubmit = () => {
    if (!userIntervention.trim()) return;

    const newMessage: ChatMessage = {
      sender: interventionSender,
      text: userIntervention,
      type: 'user',
      timestamp: getFormattedTime()
    };

    setChatHistory(prev => [...prev, newMessage]);
    setUserIntervention("");
    setLastAnalysis(`使用者扮演的【${interventionSender}】介入了對話。點擊「交由 AI 推演下一步」觀察其他角色的情緒連鎖反應！`);
  };

  // Analyze with AI Coach
  const analyzeWithAICoach = async () => {
    if (chatHistory.length === 0) {
      alert("請先開始對話推演，有對話歷史後才能進行教練分析！");
      return;
    }

    if (!apiKey.trim()) {
      alert("請先設定 Gemini API Key 才能使用 AI 教練功能。");
      setShowSettings(true);
      return;
    }

    setIsCoachLoading(true);
    setShowCoachModal(true);

    try {
      const historyText = chatHistory.map(msg => `${msg.sender}: ${msg.text}`).join('\n');

      const prompt = `
你是一位專業的「SEL 社會情緒學習 (Social Emotional Learning)」輔導教練與非暴力溝通專家。
請針對以下模擬對話歷史進行深度心理分析，並提供建設性的回饋，幫助學習者提升同理心、情緒覺察與衝突解決技巧。

【情境設定】
${scenarioDescription}

【對話歷史】
${historyText}

【你的任務】
請分析這段對話，並產出以下內容：
1. 綜合評估 (summary)：簡要評估目前的溝通氛圍（是朝向對立、冷戰、還是彼此同理方向發展？）。
2. 溝通亮點 (highlights)：指出對話中做得好的地方（例如：展現同理、誠實道歉、提出建設性方案、或成功控制情緒）。
3. 具體改善建議 (suggestions)：挑出 1 到 3 句表達不夠妥當或容易激起防衛心防的話，提供「修改前」與「修改後（更具同理心或非暴力溝通架構）」的對比，並解釋原因。
4. 核心學習重點 (selKeyTakeaway)：總結這個衝突情境在人際關係或社會情緒學習上的核心啟發。

【回覆格式規範】
請務必只回覆一個符合以下 JSON 格式的 JSON 字串，不要包含任何額外的 Markdown 標籤或說明文字：
{
  "summary": "整體溝通氛圍與成效的評估字串...",
  "highlights": [
    "亮點說明1...",
    "亮點說明2..."
  ],
  "suggestions": [
    {
      "original": "原對話中較具攻擊性或不妥的句子",
      "suggested": "更具建設性或同理心的非暴力溝通說法",
      "reason": "修改原因與其背後的心理學或溝通學原理"
    }
  ],
  "selKeyTakeaway": "給學習者的核心啟發總結..."
}
`;

      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${selectedModel}:generateContent?key=${apiKey}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: 0.7
          }
        })
      });

      if (!response.ok) {
        let errorMsg = `Gemini API 請求失敗，狀態碼: ${response.status}`;
        try {
          const errData = await response.json();
          if (errData.error?.message) {
            errorMsg += `\n詳細原因: ${errData.error.message}`;
          }
        } catch (_) {}
        throw new Error(errorMsg);
      }

      const data = await response.json();
      const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text;
      
      if (!rawText) throw new Error("API 未傳回有效的分析內容");

      const parsedFeedback = cleanAndParseJSON(rawText);
      setCoachFeedback(parsedFeedback);

    } catch (error: any) {
      console.error(error);
      setCoachFeedback({
        summary: `評估失敗：${error.message || '請確認 API 金鑰有效性與網路連線。'}`,
        highlights: ["無法產生亮點分析"],
        suggestions: [],
        selKeyTakeaway: "請重試或確認對話紀錄是否完整。"
      });
    } finally {
      setIsCoachLoading(false);
    }
  };

  // Export Transcript to Clipboard / File
  const handleExportMarkdown = () => {
    let content = `# SEL-AI 社會情緒學習模擬紀錄\n\n`;
    content += `**模擬情境**：${PRESET_SCENARIOS[selectedScenarioIndex].title}\n`;
    content += `**詳細描述**：${scenarioDescription}\n\n`;
    
    content += `## 參與角色設定\n`;
    characters.forEach(c => {
      content += `- **${c.name}**：${c.background}\n`;
      content += `  *最終情緒*：憤怒值 ${c.emotions.anger}%, 愧疚值 ${c.emotions.guilt}%, 焦慮值 ${c.emotions.anxiety}%, 冷靜值 ${c.emotions.calm}%\n`;
    });
    content += `\n**最終衝突解決指數**：${resolutionScore}/100\n\n`;
    
    content += `## 對話歷程\n\n`;
    chatHistory.forEach(msg => {
      if (msg.type === 'system') {
        content += `* [${msg.timestamp}] ${msg.text} *\n\n`;
      } else {
        const roleStr = msg.type === 'user' ? ' (使用者介入)' : '';
        content += `**${msg.sender}${roleStr}** [${msg.timestamp}]:\n> ${msg.text}\n\n`;
      }
    });

    if (coachFeedback) {
      content += `## AI 社會情緒學習教練評估\n\n`;
      content += `### 綜合評估\n${coachFeedback.summary}\n\n`;
      content += `### 溝通亮點\n`;
      coachFeedback.highlights.forEach(h => {
        content += `- ${h}\n`;
      });
      content += `\n### 溝通改善建議\n`;
      coachFeedback.suggestions.forEach((s, idx) => {
        content += `${idx + 1}. **原說法**：${s.original}\n`;
        content += `   **建議改為**：${s.suggested}\n`;
        content += `   **調整原因**：${s.reason}\n\n`;
      });
      content += `### 核心學習總結\n${coachFeedback.selKeyTakeaway}\n`;
    }

    const blob = new Blob([content], { type: 'text/markdown;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `SEL_AI_Simulation_${getFormattedTime().replace(':', '_')}.md`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleCopyClipboard = () => {
    const text = chatHistory
      .map(msg => `${msg.sender}: ${msg.text}`)
      .join('\n');
    
    navigator.clipboard.writeText(text);
    alert("對話紀錄已成功複製至剪貼簿！");
  };

  // Reset Simulation
  const handleReset = () => {
    if (window.confirm("確定要重設目前的對話與所有數值嗎？這將會清空對話紀錄。")) {
      const preset = PRESET_SCENARIOS[selectedScenarioIndex];
      setCharacters(JSON.parse(JSON.stringify(preset.characters)));
      setResolutionScore(preset.initialResolutionScore);
      setChatHistory([]);
      setLastAnalysis("已重設模擬環境。");
      setCoachFeedback(null);
    }
  };

  // Helpers for styling
  const getScoreColor = (score: number) => {
    if (score < 35) return 'from-red-500 to-orange-500';
    if (score < 65) return 'from-orange-500 to-yellow-500';
    if (score < 85) return 'from-yellow-500 to-emerald-500';
    return 'from-emerald-500 to-teal-500';
  };

  const getScoreLabel = (score: number) => {
    if (score < 35) return '情緒對立 / 衝突加劇 😠';
    if (score < 65) return '僵持冷戰 / 防衛心重 😐';
    if (score < 85) return '理性對談 / 同理傾聽 🙂';
    return '雙方諒解 / 圓滿和解 ✨';
  };

  return (
    <div className={`flex flex-col h-screen ${isDarkMode ? 'dark bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-800'} overflow-hidden transition-colors duration-300`}>
      
      {/* Top Header */}
      <header className="flex items-center justify-between px-6 py-3 border-b border-slate-200 dark:border-slate-800 bg-white/75 dark:bg-slate-900/75 backdrop-blur-md z-20 shrink-0 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-indigo-600 rounded-xl text-white shadow-lg shadow-indigo-500/30">
            <Brain size={24} className="animate-pulse-slow" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 dark:from-indigo-400 dark:via-purple-400 dark:to-pink-400">
              SEL-AI 社會情緒智慧沙盒
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">不作靈魂導師，做社會模型的練習場</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {chatHistory.length > 0 && (
            <>
              <button 
                onClick={handleCopyClipboard}
                className="p-2 text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
                title="複製對話內容"
              >
                <Copy size={18} />
              </button>
              <button 
                onClick={handleExportMarkdown}
                className="p-2 text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors flex items-center gap-1.5 text-xs font-semibold"
                title="匯出 Markdown 報告"
              >
                <Download size={18} />
                <span className="hidden md:inline">匯出報告</span>
              </button>
              <button 
                onClick={handleReset}
                className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-lg transition-colors"
                title="重設模擬"
              >
                <RotateCcw size={18} />
              </button>
            </>
          )}
          
          <button 
            onClick={() => setIsDarkMode(!isDarkMode)}
            className="p-2 text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
          >
            {isDarkMode ? <Sun size={18} /> : <Moon size={18} />}
          </button>

          <button 
            onClick={() => setShowSettings(!showSettings)}
            className={`p-2 rounded-lg transition-colors flex items-center gap-1.5 ${showSettings ? 'bg-indigo-50 text-indigo-600 dark:bg-indigo-950/40 dark:text-indigo-400' : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'}`}
          >
            <Settings size={18} />
            <span className="text-xs font-bold hidden sm:inline">設定</span>
          </button>
        </div>
      </header>

      {/* Main Container */}
      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden relative">
        
        {/* Left Sidebar - Settings & Character Status */}
        <aside className="w-full lg:w-[380px] border-b lg:border-b-0 lg:border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 overflow-y-auto shrink-0 flex flex-col p-5 space-y-5">
          
          {/* Preset Selector */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block">選擇情境主題</label>
            <div className="relative">
              <select
                value={selectedScenarioIndex}
                onChange={(e) => setSelectedScenarioIndex(Number(e.target.value))}
                className="w-full p-2.5 pl-3 pr-10 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/50 rounded-xl appearance-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent cursor-pointer font-semibold text-sm text-slate-700 dark:text-slate-200"
              >
                {PRESET_SCENARIOS.map((scenario, index) => (
                  <option key={index} value={index}>{scenario.title}</option>
                ))}
              </select>
              <ChevronDown className="absolute right-3 top-3 text-slate-400 pointer-events-none" size={16} />
            </div>
          </div>

          {/* Scenario Description */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block">事件背景細節</label>
            <textarea 
              className="w-full p-3 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/50 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none leading-relaxed text-slate-600 dark:text-slate-300"
              rows={3}
              value={scenarioDescription}
              onChange={(e) => setScenarioDescription(e.target.value)}
              placeholder="請描述發生的衝突情境..."
            />
          </div>

          {/* Character Emotion Status Cards */}
          <div className="space-y-3 flex-1">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block">
              角色心智與情緒狀態
            </label>
            
            <div className="space-y-3">
              {characters.map((char, index) => {
                const colors = [
                  { bg: 'bg-blue-500/10 dark:bg-blue-500/5', border: 'border-blue-500/30 dark:border-blue-500/20', text: 'text-blue-600 dark:text-blue-400', nameBg: 'bg-blue-500 text-white' },
                  { bg: 'bg-emerald-500/10 dark:bg-emerald-500/5', border: 'border-emerald-500/30 dark:border-emerald-500/20', text: 'text-emerald-600 dark:text-emerald-400', nameBg: 'bg-emerald-500 text-white' },
                  { bg: 'bg-amber-500/10 dark:bg-amber-500/5', border: 'border-amber-500/30 dark:border-amber-500/20', text: 'text-amber-600 dark:text-amber-400', nameBg: 'bg-amber-500 text-white' }
                ];
                const style = colors[index % 3];

                return (
                  <div key={index} className={`p-4 rounded-xl border ${style.bg} ${style.border} space-y-3 shadow-sm`}>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className={`text-xs font-extrabold px-2 py-0.5 rounded-full ${style.nameBg}`}>
                          {char.name}
                        </span>
                        <span className="text-xs text-slate-400 font-bold uppercase">角色 {index + 1}</span>
                      </div>
                      <input 
                        type="text" 
                        className="w-24 text-xs font-bold bg-transparent border-b border-dashed border-slate-300 dark:border-slate-700 text-right focus:outline-none focus:border-indigo-500 text-slate-700 dark:text-slate-200"
                        value={char.name}
                        onChange={(e) => handleCharacterChange(index, 'name', e.target.value)}
                        placeholder="修改姓名"
                      />
                    </div>

                    <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed italic">
                      角色動機：{char.background}
                    </p>

                    <div className="grid grid-cols-2 gap-x-3 gap-y-2 pt-1 border-t border-slate-200/50 dark:border-slate-800/50">
                      <div>
                        <div className="flex justify-between text-xs font-bold text-slate-500 dark:text-slate-400 mb-0.5">
                          <span>😠 憤怒</span>
                          <span>{char.emotions.anger}%</span>
                        </div>
                        <div className="w-full bg-slate-200 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
                          <div 
                            className="bg-red-500 h-full rounded-full transition-all duration-500" 
                            style={{ width: `${char.emotions.anger}%` }}
                          />
                        </div>
                      </div>
                      <div>
                        <div className="flex justify-between text-xs font-bold text-slate-500 dark:text-slate-400 mb-0.5">
                          <span>😔 愧疚</span>
                          <span>{char.emotions.guilt}%</span>
                        </div>
                        <div className="w-full bg-slate-200 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
                          <div 
                            className="bg-purple-500 h-full rounded-full transition-all duration-500" 
                            style={{ width: `${char.emotions.guilt}%` }}
                          />
                        </div>
                      </div>
                      <div>
                        <div className="flex justify-between text-xs font-bold text-slate-500 dark:text-slate-400 mb-0.5">
                          <span>😰 焦慮</span>
                          <span>{char.emotions.anxiety}%</span>
                        </div>
                        <div className="w-full bg-slate-200 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
                          <div 
                            className="bg-amber-500 h-full rounded-full transition-all duration-500" 
                            style={{ width: `${char.emotions.anxiety}%` }}
                          />
                        </div>
                      </div>
                      <div>
                        <div className="flex justify-between text-xs font-bold text-slate-500 dark:text-slate-400 mb-0.5">
                          <span>🧘 冷靜</span>
                          <span>{char.emotions.calm}%</span>
                        </div>
                        <div className="w-full bg-slate-200 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
                          <div 
                            className="bg-emerald-500 h-full rounded-full transition-all duration-500" 
                            style={{ width: `${char.emotions.calm}%` }}
                          />
                        </div>
                      </div>
                    </div>

                  </div>
                );
              })}
            </div>
          </div>

        </aside>

        {/* Right Area - Sandbox Chat & Analysis */}
        <main className="flex-1 flex flex-col bg-slate-50 dark:bg-slate-950/20 overflow-hidden">
          
          {/* Top Resolution Score Indicator */}
          <div className="px-6 py-3 bg-white dark:bg-slate-900/40 border-b border-slate-200 dark:border-slate-800 flex flex-col md:flex-row items-center justify-between gap-3 shrink-0">
            <div className="flex items-center gap-2.5 w-full md:w-auto">
              <Sparkles className="text-yellow-500 shrink-0" size={18} />
              <div className="text-sm font-bold text-slate-700 dark:text-slate-200">
                關係解決狀態：
                <span className="text-indigo-600 dark:text-indigo-400">
                  {getScoreLabel(resolutionScore)}
                </span>
              </div>
            </div>

            {/* Meter Bar */}
            <div className="w-full md:w-64 flex items-center gap-2">
              <span className="text-xs font-bold text-red-500">對立</span>
              <div className="flex-1 h-3.5 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden p-[2px] relative">
                <div 
                  className={`h-full rounded-full bg-gradient-to-r ${getScoreColor(resolutionScore)} transition-all duration-700`}
                  style={{ width: `${resolutionScore}%` }}
                />
                <span className="absolute inset-0 flex items-center justify-center text-xs font-extrabold text-slate-600 dark:text-slate-300">
                  {resolutionScore} / 100
                </span>
              </div>
              <span className="text-xs font-bold text-emerald-500">諒解</span>
            </div>
          </div>

          {/* Chat Messages Log */}
          <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6">
            
            {/* Context Notice Card */}
            <div className="p-4 rounded-xl border border-slate-200/60 dark:border-slate-800/60 bg-white/50 dark:bg-slate-900/30 text-xs text-slate-500 dark:text-slate-400 leading-relaxed max-w-3xl mx-auto flex gap-3 shadow-sm">
              <Info className="text-indigo-500 shrink-0 mt-0.5" size={16} />
              <div>
                <span className="font-bold text-slate-700 dark:text-slate-300">模擬說明：</span>
                AI 將分析情境與目前對話，選擇最適合的角色發出下一句回應。您可以扮演其中一個角色打字「親自介入」，練習「同理心」、「道歉」或「理性折衷」等情緒應對技巧，改變對話風向。
              </div>
            </div>

            {chatHistory.length === 0 ? (
              <div className="h-[60%] flex flex-col items-center justify-center text-center space-y-4">
                <div className="w-20 h-20 bg-indigo-500/10 rounded-full flex items-center justify-center border border-indigo-500/20 text-indigo-500">
                  <Brain size={40} className="animate-pulse" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-700 dark:text-slate-200">準備就緒，等待推演</h3>
                  <p className="text-xs text-slate-400 max-w-xs mt-1 leading-relaxed">
                    點擊下方的「AI 模擬下一步」開始；或在下方撰寫對話介入演練。
                  </p>
                </div>
              </div>
            ) : (
              <div className="max-w-3xl mx-auto space-y-6">
                {chatHistory.map((msg, index) => {
                  const isSystem = msg.type === "system";
                  const isUser = msg.type === "user";
                  const charColorIndex = characters.findIndex(c => c.name === msg.sender) % 3;
                  
                  // Color themes for bubbles
                  const colors = [
                    { border: 'border-blue-200 dark:border-blue-900/50', bg: 'bg-blue-50/50 dark:bg-blue-950/20', text: 'text-blue-900 dark:text-blue-100', name: 'text-blue-600 dark:text-blue-400' },
                    { border: 'border-emerald-200 dark:border-emerald-900/50', bg: 'bg-emerald-50/50 dark:bg-emerald-950/20', text: 'text-emerald-900 dark:text-emerald-100', name: 'text-emerald-600 dark:text-emerald-400' },
                    { border: 'border-amber-200 dark:border-amber-900/50', bg: 'bg-amber-50/50 dark:bg-amber-950/20', text: 'text-amber-900 dark:text-amber-100', name: 'text-amber-600 dark:text-amber-400' }
                  ];

                  const style = isSystem 
                    ? { border: 'border-slate-200 dark:border-slate-800', bg: 'bg-slate-100/80 dark:bg-slate-900/80', text: 'text-slate-500 dark:text-slate-400 italic text-center', name: '' }
                    : isUser
                      ? { border: 'border-purple-200 dark:border-purple-900/60', bg: 'bg-purple-500/10 dark:bg-purple-950/30', text: 'text-purple-900 dark:text-purple-100', name: 'text-purple-600 dark:text-purple-400' }
                      : colors[charColorIndex] || { border: 'border-slate-200 dark:border-slate-800', bg: 'bg-white dark:bg-slate-900', text: 'text-slate-800 dark:text-slate-100', name: 'text-slate-600' };

                  return (
                    <div 
                      key={index} 
                      className={`flex flex-col ${isUser ? 'items-end' : 'items-start'} ${isSystem ? 'items-center my-4' : ''} animate-fade-in-up`}
                    >
                      {!isSystem && (
                        <div className="flex items-center gap-1.5 mb-1 px-1.5">
                          <span className={`text-sm font-extrabold ${style.name}`}>
                            {msg.sender}
                          </span>
                          {isUser && (
                            <span className="bg-purple-500/20 text-purple-600 dark:text-purple-400 text-xs font-black px-1.5 py-0.2 rounded-full uppercase">
                              您扮演
                            </span>
                          )}
                          <span className="text-xs text-slate-400 font-medium">{msg.timestamp}</span>
                        </div>
                      )}
                      
                      <div className={`p-4 rounded-2xl max-w-[85%] border ${style.border} ${style.bg} ${style.text} shadow-sm leading-relaxed text-sm`}>
                        {msg.text}
                      </div>

                      {/* AI Psychology Analysis tooltip under the bubble */}
                      {msg.analysis && (
                        <div className="mt-1.5 max-w-[80%] text-xs text-slate-500 dark:text-slate-400 bg-slate-100/50 dark:bg-slate-900/50 px-2.5 py-1.5 rounded-lg flex items-start gap-1.5 border border-slate-200/50 dark:border-slate-800/30">
                          <Brain size={12} className="text-indigo-500 shrink-0 mt-0.5" />
                          <span><span className="font-bold text-slate-700 dark:text-slate-300">互動心理分析：</span>{msg.analysis}</span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {/* AI thinking skeleton */}
            {isLoading && (
              <div className="flex flex-col items-start max-w-3xl mx-auto space-y-2 animate-pulse">
                <div className="h-4 w-24 bg-slate-200 dark:bg-slate-800 rounded"></div>
                <div className="p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-[75%] space-y-2">
                  <div className="h-3.5 bg-slate-200 dark:bg-slate-800 rounded w-full"></div>
                  <div className="h-3.5 bg-slate-200 dark:bg-slate-800 rounded w-[85%]"></div>
                  <div className="h-3.5 bg-slate-200 dark:bg-slate-800 rounded w-[40%]"></div>
                </div>
                <div className="flex items-center gap-1.5 text-xs text-slate-400 font-medium">
                  <RefreshCw className="animate-spin text-indigo-500" size={12} />
                  <span>AI 正在思考情緒連鎖反應與下一步...</span>
                </div>
              </div>
            )}

            <div ref={chatEndRef} />
          </div>

          {/* Psychology Dynamics Bottom Info */}
          <div className="px-6 py-2 bg-slate-100 dark:bg-slate-900/60 text-xs text-slate-600 dark:text-slate-400 border-t border-slate-200 dark:border-slate-800/80 flex items-center gap-2 shrink-0 select-none">
            <Brain size={14} className="text-indigo-500 shrink-0" />
            <span className="font-semibold text-slate-700 dark:text-slate-300 shrink-0">動態心理解析：</span>
            <span className="truncate">{lastAnalysis}</span>
          </div>

          {/* Footer Controls Panel */}
          <footer className="bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 p-4 md:p-6 shadow-[0_-4px_12px_rgba(0,0,0,0.03)] shrink-0">
            <div className="max-w-4xl mx-auto space-y-4">
              
              {/* Primary Buttons */}
              <div className="flex flex-wrap justify-center gap-3">
                <button 
                  onClick={generateAIResponse}
                  disabled={isLoading || isCoachLoading}
                  className="flex items-center gap-2 px-8 py-3 bg-gradient-to-r from-indigo-600 via-purple-600 to-indigo-700 hover:from-indigo-500 hover:to-indigo-600 text-white rounded-full font-bold text-sm shadow-md shadow-indigo-600/10 hover:shadow-lg hover:shadow-indigo-600/20 active:scale-98 transition-all disabled:opacity-50 disabled:cursor-not-allowed transform hover:-translate-y-0.5"
                >
                  <Play size={16} />
                  {isLoading ? "思考推演中..." : "交由 AI 推演下一步對話"}
                </button>

                <button 
                  onClick={analyzeWithAICoach}
                  disabled={isLoading || isCoachLoading || chatHistory.length === 0}
                  className="flex items-center gap-2 px-6 py-3 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-full font-bold text-sm transition-all disabled:opacity-40 disabled:cursor-not-allowed border border-slate-200 dark:border-slate-700/50"
                  title="讓 AI 提供非暴力溝通與情緒智能評估"
                >
                  <Sparkles size={16} className="text-yellow-500" />
                  讓 AI 教練分析對話
                </button>
              </div>

              {/* User Intervention Line */}
              <div className="flex items-center gap-3 my-1.5">
                <div className="h-px bg-slate-200 dark:bg-slate-800 flex-1"></div>
                <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">或由您親自介入發言演練 (SEL 練習)</span>
                <div className="h-px bg-slate-200 dark:bg-slate-800 flex-1"></div>
              </div>

              {/* User Input Section */}
              <div className="flex gap-2.5">
                <div className="relative shrink-0">
                  <select 
                    className="h-full pl-3 pr-8 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700/60 rounded-xl text-xs font-extrabold text-slate-700 dark:text-slate-200 focus:ring-2 focus:ring-purple-500 outline-none appearance-none cursor-pointer"
                    value={interventionSender}
                    onChange={(e) => setInterventionSender(e.target.value)}
                  >
                    {characters.map((char, index) => (
                      <option key={index} value={char.name}>扮演 {char.name}</option>
                    ))}
                    <option value="老師/家長 (第三方)">扮演 輔導者/家長</option>
                  </select>
                  <ChevronDown className="absolute right-2.5 top-3.5 text-slate-400 pointer-events-none" size={14} />
                </div>

                <input 
                  type="text" 
                  className="flex-1 p-3 bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700/60 rounded-xl text-sm focus:ring-2 focus:ring-purple-500 dark:focus:ring-purple-400 outline-none shadow-inner text-slate-700 dark:text-slate-200 placeholder-slate-400"
                  placeholder={`代替【${interventionSender}】輸入話語... 試著展現同理心、提出折衷方案或表達真實感受。`}
                  value={userIntervention}
                  onChange={(e) => setUserIntervention(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleUserInterventionSubmit()}
                  disabled={isLoading || isCoachLoading}
                />
                
                <button 
                  onClick={handleUserInterventionSubmit}
                  disabled={!userIntervention.trim() || isLoading || isCoachLoading}
                  className="bg-purple-600 hover:bg-purple-700 dark:bg-purple-600 dark:hover:bg-purple-500 text-white p-3 rounded-xl shadow-md shadow-purple-600/10 active:scale-95 transition-all flex items-center justify-center w-12 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Send size={16} />
                </button>
              </div>
              
            </div>
          </footer>

        </main>

      </div>

      {/* API Settings Panel (Modal-like Drawer) */}
      {showSettings && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-2xl space-y-4 animate-fade-in-up">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Settings className="text-indigo-500" size={20} />
                <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100">模擬沙盒設定</h3>
              </div>
              <button 
                onClick={() => setShowSettings(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 font-bold text-sm"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase">
                  選擇 AI 模型 (Model)
                </label>
                <select
                  value={selectedModel}
                  onChange={(e) => setSelectedModel(e.target.value)}
                  className="w-full text-sm p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none text-slate-700 dark:text-slate-200 font-semibold"
                >
                  <option value="gemini-3.5-flash">gemini-3.5-flash (推薦：最新快速模型)</option>
                  <option value="gemini-2.5-flash">gemini-2.5-flash (穩定版)</option>
                  <option value="gemini-3-flash">gemini-3-flash (平衡版)</option>
                  <option value="gemini-3.1-flash-lite">gemini-3.1-flash-lite (最省額度)</option>
                  <option value="gemini-2.5-pro">gemini-2.5-pro (旗艦推理版，需付費金鑰)</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase">
                  Google Gemini API Key
                </label>
                <div className="flex gap-2">
                  <input 
                    type="password" 
                    placeholder="貼上 AI Studio 取得的 API Key..."
                    value={apiKey}
                    onChange={(e) => setApiKey(e.target.value)}
                    className="flex-1 text-sm p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none text-slate-800 dark:text-slate-200"
                  />
                  <button
                    onClick={handleSaveApiKey}
                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-bold transition-colors shrink-0"
                  >
                    儲存
                  </button>
                </div>
                {apiKeySaved && (
                  <p className="text-xs text-emerald-500 font-bold flex items-center gap-1">
                    <Check size={12} /> 金鑰已儲存至您的瀏覽器本地空間 (localStorage)
                  </p>
                )}
              </div>

              <div className="p-4 bg-indigo-50 dark:bg-indigo-950/20 rounded-xl border border-indigo-100 dark:border-indigo-900/30 text-xs text-slate-600 dark:text-slate-300 leading-relaxed space-y-2.5">
                <p className="flex items-start gap-1.5">
                  <AlertCircle size={14} className="text-amber-500 shrink-0 mt-0.5" />
                  <span>
                    <strong>安全與隱私政策：</strong>本網頁為純前端靜態頁面。您的 API 金鑰僅供本機瀏覽器發送請求給 Google API 伺服器，我們絕對不會收集、傳輸或儲存您的金鑰至任何第三方伺服器。
                  </span>
                </p>
                <a 
                  href="https://aistudio.google.com/app/apikey" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-indigo-600 dark:text-indigo-400 hover:underline font-bold"
                >
                  👉 點此免費前往 Google AI Studio 申請 API Key
                </a>
              </div>
            </div>

            <div className="pt-2 flex justify-end">
              <button 
                onClick={() => setShowSettings(false)}
                className="w-full sm:w-auto px-5 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-xl text-sm font-bold transition-colors"
              >
                關閉設定
              </button>
            </div>
          </div>
        </div>
      )}

      {/* AI Coach Feedback Modal */}
      {showCoachModal && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="w-full max-w-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-2xl max-h-[85vh] overflow-y-auto space-y-5 animate-fade-in-up">
            
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Sparkles className="text-yellow-500" size={22} />
                <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100">
                  AI 社會情緒智慧 (SEL) 溝通分析報告
                </h3>
              </div>
              <button 
                onClick={() => { setShowCoachModal(false); setCoachFeedback(null); }}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 font-bold text-sm"
              >
                ✕
              </button>
            </div>

            {isCoachLoading ? (
              <div className="py-12 flex flex-col items-center justify-center space-y-4">
                <RefreshCw className="animate-spin text-indigo-500" size={36} />
                <div className="text-center">
                  <p className="text-sm font-bold text-slate-700 dark:text-slate-200">AI 輔導教練正在審閱對話紀錄...</p>
                  <p className="text-xs text-slate-400 mt-1">分析非暴力溝通架構與情感回饋</p>
                </div>
              </div>
            ) : coachFeedback ? (
              <div className="space-y-5 text-sm leading-relaxed">
                
                {/* Summary */}
                <div className="p-4 bg-indigo-50 dark:bg-indigo-950/20 rounded-xl border border-indigo-100 dark:border-indigo-900/30">
                  <h4 className="font-bold text-indigo-900 dark:text-indigo-300 flex items-center gap-1.5 mb-1 text-sm">
                    <Info size={16} /> 溝通氛圍與成效評估
                  </h4>
                  <p className="text-slate-700 dark:text-slate-300 text-xs">{coachFeedback.summary}</p>
                </div>

                {/* Highlights */}
                <div className="space-y-2">
                  <h4 className="font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5 text-sm">
                    <Heart className="text-emerald-500" size={16} /> 溝通亮點與同理表現
                  </h4>
                  <ul className="list-disc list-inside space-y-1 text-xs text-slate-600 dark:text-slate-400 pl-2">
                    {coachFeedback.highlights.map((h, idx) => (
                      <li key={idx}>{h}</li>
                    ))}
                  </ul>
                </div>

                {/* Suggestions Table/List */}
                {coachFeedback.suggestions && coachFeedback.suggestions.length > 0 && (
                  <div className="space-y-3">
                    <h4 className="font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5 text-sm">
                      <Brain className="text-indigo-500" size={16} /> 具體溝通修正與練習建議
                    </h4>
                    <div className="space-y-3">
                      {coachFeedback.suggestions.map((item, idx) => (
                        <div key={idx} className="p-3.5 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-slate-100 dark:border-slate-800 space-y-2">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
                            <div className="p-2.5 bg-red-500/10 dark:bg-red-500/5 rounded-lg border border-red-500/20 text-red-700 dark:text-red-400">
                              <span className="font-bold block mb-0.5">⚠️ 原表達方式：</span>
                              「{item.original}」
                            </div>
                            <div className="p-2.5 bg-emerald-500/10 dark:bg-emerald-500/5 rounded-lg border border-emerald-500/20 text-emerald-700 dark:text-emerald-400">
                              <span className="font-bold block mb-0.5">💡 建議換成這樣說（同理心）：</span>
                              「{item.suggested}」
                            </div>
                          </div>
                          <div className="text-[11px] text-slate-500 dark:text-slate-400 pt-1 border-t border-slate-200/50 dark:border-slate-800/50">
                            <span className="font-bold text-slate-700 dark:text-slate-300">溝通學依據：</span>{item.reason}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Key Takeaway */}
                <div className="p-4 bg-gradient-to-r from-purple-500/10 to-indigo-500/10 rounded-xl border border-purple-500/20 text-xs">
                  <h4 className="font-bold text-purple-900 dark:text-purple-300 flex items-center gap-1.5 mb-1 text-sm">
                    <Sparkles className="text-yellow-500" size={16} /> 本次情境的核心 SEL 啟示
                  </h4>
                  <p className="text-slate-700 dark:text-slate-300 italic">{coachFeedback.selKeyTakeaway}</p>
                </div>

              </div>
            ) : (
              <p className="text-center text-xs text-slate-400">無可用的分析結果。</p>
            )}

            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex justify-between gap-3">
              {coachFeedback && (
                <button
                  onClick={handleExportMarkdown}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5"
                >
                  <Download size={14} />
                  下載為完整 Markdown 報告
                </button>
              )}
              <button 
                onClick={() => { setShowCoachModal(false); setCoachFeedback(null); }}
                className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition-colors ml-auto"
              >
                關閉報告
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
