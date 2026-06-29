import React, { useState, useEffect, useRef } from 'react';
import { Send, Settings, Play, RefreshCw, MessageSquare, AlertCircle, ChevronDown, User } from 'lucide-react';

const PRESET_SCENARIOS = [
  {
    title: "1. 損壞借用物品 (同儕衝突)",
    description: "阿傑借了小明的絕版珍藏漫畫，但不小心在書頁上滴到了飲料，留下明顯的污漬。阿傑把漫畫還給小明時，還沒想好怎麼開口。小明翻開漫畫發現了污漬，非常生氣。",
    characters: [
      { name: "阿傑", background: "犯錯者。覺得很內疚，但又怕被罵，想要掩飾或者找藉口說不是故意的。" },
      { name: "小明", background: "受害者。非常珍惜這本漫畫，現在感到既心痛又生氣，覺得對方不尊重自己的物品。" },
      { name: "班長", background: "旁觀者/調解者。剛好路過看到兩人在爭執，希望能平息衝突，不希望同學感情破裂。" }
    ]
  },
  {
    title: "2. 報告擺爛搭便車 (校園分工)",
    description: "大學通識課的期末分組報告，小安負責統整資料，但小玲直到死線前一天晚上都沒交出她負責的部分。小安熬夜幫小玲做完了，隔天在討論室遇到小玲。",
    characters: [
      { name: "小玲", background: "犯錯者。最近社團很忙所以忘記了報告，覺得小安既然已經做完了，應該就沒事了吧，想裝傻混過去。" },
      { name: "小安", background: "受害者。熬夜非常疲憊，覺得小玲極度不負責任，破壞了團隊合作的信任，現在滿腔怒火。" },
      { name: "助教", background: "旁觀者/調解者。來關心各組報告進度，察覺到氣氛不對勁，試圖引導雙方好好溝通並釐清責任。" }
    ]
  },
  {
    title: "3. 偷吃冰箱食物 (家庭界線)",
    description: "妹妹特地排隊買了限量版的草莓蛋糕放在冰箱，並貼了名字。哥哥下班回家肚子餓，沒仔細看就順手拿去吃掉了。妹妹發現後崩潰大哭。",
    characters: [
      { name: "哥哥", background: "犯錯者。覺得只是一塊蛋糕而已，妹妹反應太大了吧，但也知道自己理虧，有點拉不下臉道歉。" },
      { name: "妹妹", background: "受害者。那是期待已久的點心，覺得哥哥總是隨便拿自己的東西，沒有界線且不尊重人。" },
      { name: "媽媽", background: "旁觀者/調解者。被吵鬧聲引來，希望兄妹可以互相理解，哥哥應該要賠償或道歉，妹妹也要冷靜。" }
    ]
  },
  {
    title: "4. 臨時取消約會 (社交承諾)",
    description: "小華和小莉約好週末要去聽演唱會，票都買好了。但小華在演唱會前兩小時突然傳訊息說因為臨時有工作不能去了，讓已經在現場的小莉非常錯愕。",
    characters: [
      { name: "小華", background: "犯錯者。老闆臨時交辦緊急任務，雖然覺得抱歉但認為工作比較重要，希望小莉能體諒。" },
      { name: "小莉", background: "受害者。期待了很久的演唱會被打亂，覺得小華總是以工作為藉口，不在乎自己的感受。" },
      { name: "共同好友", background: "旁觀者/調解者。小莉打電話來抱怨，好友試圖安撫小莉，同時也幫忙想辦法看能不能把票轉讓或尋找補救方案。" }
    ]
  },
  {
    title: "5. 溝通不良導致失誤 (職場/社團)",
    description: "社團舉辦大型迎新宿營，活動長交代器材長要租借發電機。但到了營地當天，卻發現發電機沒送到。兩人在營地當著大家的面吵了起來。",
    characters: [
      { name: "器材長", background: "犯錯者。以為活動長只是口頭提議，沒有正式確認時間，覺得是活動長指令不清楚，試圖推卸責任。" },
      { name: "活動長", background: "受害者/負責人。營隊進度嚴重落後，覺得器材長辦事不牢靠，現在只想趕快解決問題並追究責任。" },
      { name: "總召", background: "旁觀者/調解者。需要掌控大局，必須立刻制止爭吵，引導兩人先放下情緒，先想辦法弄到電源最重要。" }
    ]
  }
];

export default function SelAiSandbox() {
  // 情境與角色狀態
  const [selectedScenarioIndex, setSelectedScenarioIndex] = useState(0);
  const [scenarioDescription, setScenarioDescription] = useState(PRESET_SCENARIOS[0].description);
  const [characters, setCharacters] = useState(PRESET_SCENARIOS[0].characters);
  
  // 系統狀態
  const [apiKey, setApiKey] = useState("");
  const [showApiKeyInput, setShowApiKeyInput] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  
  // 聊天狀態
  const [chatHistory, setChatHistory] = useState([]);
  const [userIntervention, setUserIntervention] = useState("");
  const [interventionSender, setInterventionSender] = useState("");
  const chatEndRef = useRef(null);

  // 當選擇的情境改變時，更新描述和角色，並清空對話
  useEffect(() => {
    const preset = PRESET_SCENARIOS[selectedScenarioIndex];
    setScenarioDescription(preset.description);
    setCharacters(JSON.parse(JSON.stringify(preset.characters))); // 深拷貝避免改動到預設值
    setChatHistory([]);
    setInterventionSender(preset.characters[0].name); // 預設使用者扮演角色1
  }, [selectedScenarioIndex]);

  // 自動捲動到最新訊息
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatHistory]);

  const handleCharacterChange = (index, field, value) => {
    const newCharacters = [...characters];
    newCharacters[index][field] = value;
    setCharacters(newCharacters);
  };

  const generateAIResponse = async () => {
    // 檢查 API Key 防呆
    if (!apiKey.trim()) {
      setChatHistory(prev => [...prev, {
        sender: "系統提示",
        text: `(系統提示：無法產生對話，因為您尚未輸入 API Key。\n\n⚠️ 為了進行推演，請點擊左下方的「進階設定 (API Key)」，填寫您專屬的 Gemini API Key 再重試一次。)`,
        type: "system"
      }]);
      return;
    }

    setIsLoading(true);

    try {
      // 整理歷史對話
      const historyText = chatHistory.length === 0 
        ? "目前對話才剛開始。" 
        : chatHistory.map(msg => `${msg.sender}: ${msg.text}`).join('\n');

      // 建構提示詞
      const prompt = `
你現在是一個「SEL 社會情緒學習多角色模擬系統」。
請根據以下情境與角色設定，產生**其中一個角色**的下一句對話。

【情境設定】
${scenarioDescription}

【角色設定與內心動機】
1. ${characters[0].name}: ${characters[0].background}
2. ${characters[1].name}: ${characters[1].background}
3. ${characters[2].name}: ${characters[2].background}

【目前的對話歷史】
${historyText}

【你的任務】
判斷現在最適合輪到哪個角色發言（或是誰被 cue 到），並以該角色的視角、性格和內心動機，產生**一句**符合當下情境的台詞。
對話必須真實、可能帶有情緒，讓使用者能觀察社會模型的互動。
請嚴格使用以下格式回覆（包含冒號）：
角色名稱：講出的台詞
`;

      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash:generateContent?key=${apiKey}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contents: [{
            parts: [{ text: prompt }]
          }],
          generationConfig: {
            temperature: 0.7,
            maxOutputTokens: 150,
          }
        })
      });

      if (!response.ok) {
        let errorMsg = `HTTP error! status: ${response.status}`;
        try {
          const errData = await response.json();
          if (errData.error?.message) {
            errorMsg += `\n詳細原因: ${errData.error.message}`;
          }
        } catch (_) {}
        throw new Error(errorMsg);
      }

      const result = await response.json();
      const textResponse = result.candidates?.[0]?.content?.parts?.[0]?.text;

      if (textResponse) {
        const cleanedResponse = textResponse.trim();
        // 簡單解析 "名字：台詞"
        const separatorIndex = cleanedResponse.indexOf('：') !== -1 ? cleanedResponse.indexOf('：') : cleanedResponse.indexOf(':');
        
        if (separatorIndex !== -1) {
          const senderName = cleanedResponse.substring(0, separatorIndex).trim();
          const messageText = cleanedResponse.substring(separatorIndex + 1).trim();
          
          setChatHistory(prev => [...prev, {
            sender: senderName,
            text: messageText,
            type: "ai"
          }]);
        } else {
          // 如果解析失敗，直接視為系統描述
          setChatHistory(prev => [...prev, {
            sender: "AI 系統",
            text: cleanedResponse,
            type: "ai"
          }]);
        }
      }
    } catch (error) {
      console.error("生成回應時發生錯誤:", error);
      setChatHistory(prev => [...prev, {
        sender: "系統提示",
        text: `(系統提示：API 請求失敗。\n\n詳細錯誤: ${error.message}\n⚠️ 請確認您填寫的 Gemini API Key 是否正確且有效。)`,
        type: "system"
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleUserInterventionSubmit = () => {
    if (!userIntervention.trim()) return;

    setChatHistory(prev => [...prev, {
      sender: interventionSender,
      text: userIntervention,
      type: "user"
    }]);
    setUserIntervention("");
  };

  return (
    <div className="flex flex-col md:flex-row h-screen bg-slate-50 text-slate-800 font-sans">
      
      {/* 左側：設定區 */}
      <div className="w-full md:w-1/3 p-6 bg-white border-r border-slate-200 overflow-y-auto shadow-sm z-10 flex flex-col h-full">
        <div className="flex items-center gap-2 mb-6">
          <MessageSquare className="text-blue-600" size={28} />
          <h1 className="text-2xl font-bold text-slate-800 tracking-tight">SEL-AI 沙盒</h1>
        </div>
        
        <p className="text-sm text-slate-600 mb-6 font-medium bg-blue-50 p-3 rounded-lg border border-blue-100">
          不作靈魂導師，做社會模型的練習場。<br/>在安全環境中練習換位思考與承擔責任。
        </p>

        {/* 情境選擇下拉選單 */}
        <div className="mb-6">
          <label className="block text-sm font-semibold text-slate-700 mb-2 flex items-center gap-2">
            <Settings size={16}/> 選擇預設生活情境
          </label>
          <div className="relative">
            <select
              value={selectedScenarioIndex}
              onChange={(e) => setSelectedScenarioIndex(Number(e.target.value))}
              className="w-full p-3 bg-white border border-slate-300 rounded-lg appearance-none focus:ring-2 focus:ring-blue-500 focus:border-transparent cursor-pointer font-medium text-slate-700"
            >
              {PRESET_SCENARIOS.map((scenario, index) => (
                <option key={index} value={index}>{scenario.title}</option>
              ))}
            </select>
            <ChevronDown className="absolute right-3 top-3 text-slate-400 pointer-events-none" size={20} />
          </div>
        </div>

        <div className="mb-6">
          <label className="block text-sm font-semibold text-slate-700 mb-2">事件情境描述</label>
          <textarea 
            className="w-full p-3 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none leading-relaxed"
            rows="4"
            value={scenarioDescription}
            onChange={(e) => setScenarioDescription(e.target.value)}
            placeholder="請描述發生了什麼衝突或事件..."
          />
        </div>

        <div className="space-y-4 mb-6 flex-grow">
          <label className="block text-sm font-semibold text-slate-700">三位角色的設定與動機</label>
          {characters.map((char, index) => (
            <div key={index} className="bg-slate-50 p-4 rounded-lg border border-slate-200">
              <div className="flex gap-2 mb-2">
                <span className="bg-blue-100 text-blue-800 text-xs font-bold px-2 py-1 rounded">角色 {index + 1}</span>
                <input 
                  type="text" 
                  className="flex-1 px-2 py-1 text-sm border border-slate-300 rounded focus:ring-1 focus:ring-blue-500 font-medium"
                  value={char.name}
                  onChange={(e) => handleCharacterChange(index, 'name', e.target.value)}
                  placeholder="角色名稱"
                />
              </div>
              <textarea 
                className="w-full p-2 border border-slate-300 rounded text-sm focus:ring-1 focus:ring-blue-500 resize-none text-slate-600"
                rows="2"
                value={char.background}
                onChange={(e) => handleCharacterChange(index, 'background', e.target.value)}
                placeholder="他的內心狀態、性格或動機..."
              />
            </div>
          ))}
        </div>

        {/* API Key 設定區 (含防呆與教學連結) */}
        <div className="mt-auto pt-4 border-t border-slate-200">
           <button 
             onClick={() => setShowApiKeyInput(!showApiKeyInput)}
             className="text-sm font-medium text-slate-500 hover:text-slate-800 flex items-center gap-2 transition-colors"
           >
             <Settings size={16} /> 進階設定 (API Key)
           </button>
           {showApiKeyInput && (
             <div className="mt-4 p-4 bg-slate-100 rounded-lg border border-slate-200 shadow-inner">
                <label className="block text-xs font-bold text-slate-600 mb-2">Google Gemini API Key</label>
                <input 
                  type="password" 
                  placeholder="請貼上您的 API Key..."
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  className="w-full text-sm p-2 mb-3 border border-slate-300 rounded focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
                <div className="text-xs text-slate-600 leading-relaxed space-y-2">
                  <p className="flex items-start gap-1">
                    <AlertCircle size={14} className="text-amber-500 shrink-0 mt-0.5" />
                    安全提醒：共用網頁無法儲存私鑰，請務必自備 API Key 才能執行 AI 推演。
                  </p>
                  <a 
                    href="https://aistudio.google.com/app/apikey" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-blue-600 hover:text-blue-800 hover:underline font-semibold bg-blue-50 px-2 py-1 rounded"
                  >
                    👉 點此前往 Google AI Studio 免費申請
                  </a>
                </div>
             </div>
           )}
        </div>
      </div>

      {/* 右側：沙盒對話演練區 */}
      <div className="w-full md:w-2/3 flex flex-col h-full bg-slate-200/50">
        
        {/* 對話顯示區 */}
        <div className="flex-1 overflow-y-auto p-4 md:p-8">
          {chatHistory.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-slate-400 space-y-4">
              <div className="w-24 h-24 bg-slate-100 rounded-full flex items-center justify-center border-4 border-white shadow-sm">
                <User size={48} className="text-slate-300" />
              </div>
              <p className="text-lg font-medium text-slate-500">情境設定完成</p>
              <p className="text-sm">點擊下方「推演下一步」開始模擬，或者直接由您介入對話。</p>
            </div>
          ) : (
            <div className="space-y-6 max-w-3xl mx-auto">
              {chatHistory.map((msg, index) => {
                const isSystem = msg.type === "system";
                const isUser = msg.type === "user";
                const charColorIndex = characters.findIndex(c => c.name === msg.sender) % 3;
                
                // 為不同角色分配顏色
                const colorClasses = [
                  "bg-blue-100 text-blue-900 border-blue-200", 
                  "bg-emerald-100 text-emerald-900 border-emerald-200", 
                  "bg-amber-100 text-amber-900 border-amber-200"
                ];
                const msgColor = isSystem ? "bg-slate-200 text-slate-600 border-slate-300 italic" : 
                                 isUser ? "bg-purple-100 text-purple-900 border-purple-200 ring-2 ring-purple-400" :
                                 (colorClasses[charColorIndex] || "bg-white text-slate-800 border-slate-200");

                return (
                  <div key={index} className={`flex flex-col ${isUser ? 'items-end' : 'items-start'} ${isSystem ? 'items-center my-8' : ''}`}>
                    {!isSystem && (
                      <span className={`text-xs font-bold mb-1 px-1 ${isUser ? 'text-purple-600' : 'text-slate-500'}`}>
                        {msg.sender} {isUser && "(由您扮演)"}
                      </span>
                    )}
                    <div className={`p-4 rounded-2xl max-w-[85%] border shadow-sm ${msgColor}`}>
                      {msg.text}
                    </div>
                  </div>
                )
              })}
              <div ref={chatEndRef} />
            </div>
          )}
          
          {isLoading && (
            <div className="flex items-center gap-2 text-slate-500 p-4 max-w-3xl mx-auto">
              <RefreshCw className="animate-spin" size={18} />
              <span className="text-sm font-medium">AI 正在思考各角色的反應...</span>
            </div>
          )}
        </div>

        {/* 底部操作區 */}
        <div className="bg-white border-t border-slate-200 p-4 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)]">
          <div className="max-w-4xl mx-auto space-y-4">
            
            <div className="flex justify-center">
              <button 
                onClick={generateAIResponse}
                disabled={isLoading}
                className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700 text-white px-8 py-3 rounded-full font-bold shadow-md transition-all disabled:opacity-50 disabled:cursor-not-allowed transform hover:scale-105 active:scale-95"
              >
                <Play size={18} /> {isLoading ? "推演中..." : "交由 AI 推演下一步"}
              </button>
            </div>

            <div className="flex items-center gap-3">
              <div className="h-px bg-slate-200 flex-1"></div>
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">或由您親自介入演練 (SEL 練習)</span>
              <div className="h-px bg-slate-200 flex-1"></div>
            </div>

            <div className="flex gap-2">
              <select 
                className="p-3 border border-slate-300 rounded-xl bg-slate-50 text-sm font-bold text-slate-700 focus:ring-2 focus:ring-purple-500 outline-none"
                value={interventionSender}
                onChange={(e) => setInterventionSender(e.target.value)}
              >
                {characters.map((char, index) => (
                  <option key={index} value={char.name}>扮演 {char.name}</option>
                ))}
                <option value="老師/家長 (外部介入)">外部介入</option>
              </select>
              <input 
                type="text" 
                className="flex-1 p-3 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-purple-500 outline-none shadow-inner"
                placeholder={`代替 ${interventionSender} 說些什麼... 練習道歉、調解或表達感受`}
                value={userIntervention}
                onChange={(e) => setUserIntervention(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleUserInterventionSubmit()}
              />
              <button 
                onClick={handleUserInterventionSubmit}
                className="bg-purple-600 hover:bg-purple-700 text-white p-3 rounded-xl shadow-md transition-colors flex items-center justify-center w-12"
              >
                <Send size={18} />
              </button>
            </div>
            
          </div>
        </div>
      </div>

    </div>
  );
}