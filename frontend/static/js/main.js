document.addEventListener('DOMContentLoaded', async function() {
    await i18n.ready();
    // 应用 HTML 静态文本翻译
    i18n.applyTranslations();

    const inputs = document.querySelectorAll('.char-input');
    const calculateBtn = document.getElementById('calculateBtn');
    let strokes = [];
    let selectedType = null;

    function setStatus(message, type = '') {
        const status = document.getElementById('suanshiStatus');
        if (!status) return;
        status.textContent = message;
        status.dataset.type = type;
    }

    // 检查输入：仅校验是否三个字都填了，不再控制按钮 disabled 状态
    function checkInputs() {
        return Array.from(inputs).every(input => input.value.length === 1);
    }

    // 输入框自动跳转
    inputs.forEach((input, index) => {
        input.addEventListener('input', function(e) {
            const value = e.target.value;
            if (value && !/^[\u4e00-\u9fa5]$/.test(value)) {
                e.target.value = '';
                return;
            }
            if (e.target.value.length === 1) {
                if (index < inputs.length - 1) {
                    inputs[index + 1].focus();
                }
            }
            checkInputs();
        });
    });

    calculateBtn.addEventListener('click', async function() {
        // 校验：必须输入三个汉字
        if (!checkInputs()) {
            setStatus(i18n.t('suanshi.error.three_chars_required'), 'error');
            return;
        }

        this.disabled = true;
        strokes = [];
        setStatus(i18n.t('suanshi.status.querying_strokes'));
        try {
            for (let i = 0; i < inputs.length; i++) {
                const response = await fetch(i18n.apiUrl('/get_strokes'), {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ character: inputs[i].value })
                });
                const data = await response.json();
                if (response.ok && data.strokes) {
                    strokes.push(data.strokes);
                } else if (response.status === 404) {
                    // 笔画未查询到，用 null 占位，显示时提示用户点击修改
                    strokes.push(null);
                } else {
                    throw new Error(data.error?.message || i18n.t('suanshi.status.strokes_error'));
                }
            }
        } catch (error) {
            setStatus(error.message || i18n.t('suanshi.status.strokes_failed'), 'error');
            return;
        } finally {
            this.disabled = false;
        }

        // 隐藏输入区域和介绍文本
        document.getElementById('characterInput').classList.add('hidden');
        document.querySelectorAll('.intro-text').forEach(element => {
            element.classList.add('hidden');
        });

        // 显示笔画结果（每个笔画数可点击修改）
        showStrokeResult();
    });

    // 显示笔画结果 + 查看签号按钮
    function showStrokeResult() {
        const strokeUnit = i18n.t('calendar.unit.画');
        for (let i = 0; i < 3; i++) {
            const el = document.getElementById('stroke' + (i + 1));
            const s = strokes[i];
            const displayText = s === null
                ? `<span class="stroke-display-placeholder">${i18n.t('suanshi.stroke_not_found')}</span>`
                : `${numToChineseUpper(s)}${strokeUnit}`;
            el.innerHTML =
                `<span class="char-display">${inputs[i].value}</span>` +
                `<span class="stroke-display" data-index="${i}" title="${i18n.t('suanshi.stroke_edit_hint')}">${displayText}</span>`;
        }
        document.getElementById('strokeResult').classList.remove('hidden');
        document.getElementById('showSignBtn').classList.remove('hidden');
        // 给每个笔画显示框绑定点击编辑事件
        document.querySelectorAll('.stroke-display').forEach(el => {
            el.addEventListener('click', function() {
                startEditStroke(this);
            });
        });
        setStatus(i18n.t('suanshi.stroke_edit_hint'));
    }

    // 开始编辑笔画数：把显示文本替换为输入框
    function startEditStroke(el) {
        if (el.classList.contains('editing')) return;
        const idx = parseInt(el.dataset.index, 10);
        const current = strokes[idx];
        el.classList.add('editing');
        el.classList.remove('invalid');
        const input = document.createElement('input');
        input.type = 'number';
        input.min = '1';
        input.max = '52';
        input.value = current === null ? '' : current;
        input.placeholder = '1-52';
        el.innerHTML = '';
        el.appendChild(input);
        input.focus();
        input.select();

        // 回车或失焦时保存
        const saveEdit = () => {
            const val = parseInt(input.value, 10);
            if (isNaN(val) || val < 1 || val > 52) {
                el.classList.add('invalid');
                setStatus(i18n.t('suanshi.stroke_invalid'), 'error');
                input.focus();
                return;
            }
            strokes[idx] = val;
            const strokeUnit = i18n.t('calendar.unit.画');
            el.classList.remove('editing', 'invalid');
            el.innerHTML = `${numToChineseUpper(val)}${strokeUnit}`;
            setStatus(i18n.t('suanshi.stroke_edit_hint'));
        };

        input.addEventListener('keydown', function(e) {
            if (e.key === 'Enter') {
                e.preventDefault();
                saveEdit();
            } else if (e.key === 'Escape') {
                // 取消编辑，恢复原值
                el.classList.remove('editing', 'invalid');
                const strokeUnit = i18n.t('calendar.unit.画');
                if (current === null) {
                    el.innerHTML = `<span class="stroke-display-placeholder">${i18n.t('suanshi.stroke_not_found')}</span>`;
                } else {
                    el.innerHTML = `${numToChineseUpper(current)}${strokeUnit}`;
                }
                setStatus(i18n.t('suanshi.stroke_edit_hint'));
            }
        });
        input.addEventListener('blur', saveEdit);
    }

    // 求测类型按钮点击事件（新流程：在解签详解之后，显示对应分项解签）
    document.querySelectorAll('.qc-type-btn, .qc-sy-type-btn').forEach(btn => {
        btn.addEventListener('click', async function() {
            // 移除其他按钮的选中状态
            document.querySelectorAll('.qc-type-btn, .qc-sy-type-btn').forEach(b =>
                b.classList.remove('selected'));
            // 添加当前按钮的选中状态
            this.classList.add('selected');
            selectedType = this.dataset.type;

            // 显示具体分项解签区域
            const specificSection = document.getElementById('specificSection');
            specificSection.classList.remove('hidden');

            const typeMap = {
                'career': i18n.t('suanshi.type_career'),
                'wealth': i18n.t('suanshi.type_wealth'),
                'love': i18n.t('suanshi.type_love'),
                'health': i18n.t('suanshi.type_health'),
                'study': i18n.t('suanshi.type_study'),
                'general': i18n.t('suanshi.type_general')
            };

            document.getElementById('specificTitle').textContent =
                `${typeMap[selectedType]}${i18n.t('suanshi.interpretation_suffix')}`;
            await typeWriter(document.getElementById('specificInterpretation'),
                window.guaData[selectedType]);

            // 显示重新测算按钮
            showButton('restartBtn');
        });
    });

    // 添加数字转汉字函数
    function numToChineseUpper(num) {
        if (num < 0 || num > 99) {
            return num.toString();
        }

        const chineseUpperDigits = {
            0: i18n.t('calendar.digit.zero_circle'),
            1: i18n.t('calendar.digit.one'),
            2: i18n.t('calendar.digit.two'),
            3: i18n.t('calendar.digit.three'),
            4: i18n.t('calendar.digit.four'),
            5: i18n.t('calendar.digit.five'),
            6: i18n.t('calendar.digit.six'),
            7: i18n.t('calendar.digit.seven'),
            8: i18n.t('calendar.digit.eight'),
            9: i18n.t('calendar.digit.nine')
        };
        const ten = i18n.t('calendar.digit.ten');

        if (num < 10) {
            return chineseUpperDigits[num];
        } else if (num < 20) {
            return ten + (num === 10 ? '' : chineseUpperDigits[num % 10]);
        } else {
            const tens = Math.floor(num / 10);
            const ones = num % 10;
            return chineseUpperDigits[tens] + ten + (ones === 0 ? '' : chineseUpperDigits[ones]);
        }
    }

    // 显示签号
    document.getElementById('showSignBtn').addEventListener('click', async function() {
        // 校验：是否有未查到且未手动补全的笔画
        if (strokes.some(s => s === null || s === undefined)) {
            setStatus(i18n.t('suanshi.stroke_incomplete'), 'error');
            return;
        }
        try {
            // 禁用按钮防止重复点击
            this.disabled = true;
            
            const response = await fetch(i18n.apiUrl('/calculate_sign'), {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ strokes: strokes })
            });
            const data = await response.json();
            
            if (!data || !data.sign_number) {
                throw new Error(i18n.t('suanshi.error.invalid_sign'));
            }
            
            // 更新显示
            document.getElementById('signNumber').textContent = data.sign_number;
            document.getElementById('signResult').classList.remove('hidden');
            document.getElementById('strokeResult').classList.add('hidden');
            
            // 确保解卦按钮可见
            const showGuaBtn = document.getElementById('showGuaBtn');
            if (showGuaBtn) {
                // 移除所有可能的隐藏类
                showGuaBtn.classList.remove('hidden');
                showGuaBtn.style.display = 'block';
                
                // 使用 Promise 确保按钮渲染完成
                await new Promise(resolve => setTimeout(resolve, 100));
                
                // 检查按钮是否在视口内
                const buttonRect = showGuaBtn.getBoundingClientRect();
                if (buttonRect.bottom > window.innerHeight) {
                    window.scrollTo({
                        top: window.scrollY + buttonRect.bottom - window.innerHeight + 50,
                        behavior: 'smooth'
                    });
                }
            }
        } catch (error) {
            console.error('显示签号时出错:', error);
            setStatus(i18n.t('suanshi.status.show_sign_error'), 'error');
        } finally {
            // 重新启用按钮
            this.disabled = false;
        }
    });

    // 修改显示卦象信息的部分
    document.getElementById('showGuaBtn').addEventListener('click', async function() {
        try {
            // 禁用按钮防止重复点击
            this.disabled = true;
            
            const signNumber = document.getElementById('signNumber').textContent;
            if (!signNumber) {
                throw new Error(i18n.t('suanshi.error.sign_not_found'));
            }
            
            // 仅隐藏算事结果流程内的按钮，顶部导航始终可用
            document.querySelectorAll('.result-section .ancient-btn').forEach(btn => btn.classList.add('hidden'));
            document.querySelectorAll('.gua-section').forEach(section => section.classList.add('hidden'));
            
            const response = await fetch(i18n.apiUrl('/get_gua_info'), {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ sign_number: parseInt(signNumber) })
            });
            
            const data = await response.json();
            if (!response.ok || !data || data.error) {
                throw new Error(data.error?.message || i18n.t('suanshi.error.get_gua_failed'));
            }
            
            // 保存数据
            window.guaData = data;
            
            // 更新显示
            document.getElementById('guaResult').classList.remove('hidden');
            document.getElementById('signResult').classList.add('hidden');
            
            // 先播放 12,700 字古籍字表逐格查字动画（可跳过/重看，不可用时平滑跳过）
            const matrixStage = document.getElementById('oracleMatrixStage');
            if (matrixStage && window.OracleMatrix) {
                const matrixLang = (document.documentElement.lang || '').toLowerCase() === 'zh-hans'
                    ? 'zh-hans'
                    : 'zh-hant';
                await window.OracleMatrix.play(matrixStage, parseInt(signNumber, 10), { lang: matrixLang });
            }

            // 显示签文区域并确保其可见
            const signSection = document.getElementById('signText').closest('.gua-section');
            signSection.classList.remove('hidden');
            
            // 逐字显示签文
            await typeWriter(document.getElementById('signText'), data.sign_text);

            // 签文显示完毕后直接进入"查看解签"按钮（已去除卦属/吉凶两步）
            const nextButton = document.getElementById('showInterpretationBtn');
            if (nextButton) {
                nextButton.classList.remove('hidden');
                nextButton.style.display = 'block';

                // 检查按钮可见性
                await new Promise(resolve => setTimeout(resolve, 100));
                const buttonRect = nextButton.getBoundingClientRect();
                if (buttonRect.bottom > window.innerHeight) {
                    window.scrollTo({
                        top: window.scrollY + buttonRect.bottom - window.innerHeight + 50,
                        behavior: 'smooth'
                    });
                }
            }
        } catch (error) {
            console.error('显示卦象信息时出错:', error);
            setStatus(i18n.t('suanshi.status.show_gua_error'), 'error');
        } finally {
            // 重新启用按钮
            this.disabled = false;
        }
    });

    // 修改显示解签部分的代码
    document.getElementById('showInterpretationBtn').addEventListener('click', async function() {
        this.classList.add('hidden');
        document.getElementById('guaResult').classList.add('hidden');
        document.getElementById('interpretationResult').classList.remove('hidden');

        // 新流程：只显示解签详解 + 求测类型选择，具体分项等用户选类型后再显示
        // （qcTypeSection 和 specificSection 的 hidden 状态由 restart 和类型按钮控制）

        await typeWriter(document.getElementById('interpretation1'),
            window.guaData.interpretation1);

        // 解签详解显示完毕后，显示求测类型选择
        document.getElementById('qcTypeSection').classList.remove('hidden');

        // 滚动到求测类型选择区域
        await new Promise(resolve => setTimeout(resolve, 100));
        const qcSection = document.getElementById('qcTypeSection');
        const qcRect = qcSection.getBoundingClientRect();
        if (qcRect.bottom > window.innerHeight) {
            window.scrollTo({
                top: window.scrollY + qcRect.bottom - window.innerHeight + 50,
                behavior: 'smooth'
            });
        }
    });

    // 重新开始
    document.getElementById('restartBtn').addEventListener('click', function() {
        // 清空输入
        inputs.forEach(input => input.value = '');

        // 开始测算按钮恢复可点击状态（新流程：不再 disabled，由点击时校验）
        calculateBtn.disabled = false;
        calculateBtn.classList.remove('hidden');

        // 隐藏所有结果区域
        document.querySelectorAll('.result-section').forEach(section => {
            section.classList.add('hidden');
        });

        // 只重置算事流程按钮，不影响导航
        document.querySelectorAll('.result-section .ancient-btn').forEach(btn => {
            btn.classList.add('hidden');
        });

        // 重置古籍字表查字动画
        const matrixStage = document.getElementById('oracleMatrixStage');
        if (matrixStage) {
            if (window.OracleMatrix) window.OracleMatrix.reset(matrixStage);
            matrixStage.classList.add('hidden');
        }

        // 清空所有内容
        document.getElementById('signText').textContent = '';
        document.getElementById('interpretation1').textContent = '';
        document.getElementById('specificInterpretation').textContent = '';

        // 重置所有 interpretation-section 为隐藏状态（包括 qcTypeSection 和 specificSection）
        document.querySelectorAll('.interpretation-section').forEach(section => {
            section.classList.add('hidden');
        });

        // 重置求测类型按钮选中状态
        document.querySelectorAll('.qc-type-btn, .qc-sy-type-btn').forEach(b =>
            b.classList.remove('selected'));
        selectedType = null;

        // 清空状态提示
        setStatus('');

        // 显示输入区域和介绍文本
        document.getElementById('characterInput').classList.remove('hidden');
        document.querySelectorAll('.intro-text').forEach(element => {
            element.classList.remove('hidden');
        });
        // 显示导航按钮
        document.querySelectorAll('.nav-btn').forEach(btn => {
            btn.classList.remove('hidden');
        });
    });

    async function typeWriter(element, text, chunkSize = 3, interval = 45) {
        const characters = Array.from(text || '');
        element.textContent = '';

        if (!characters.length) return;
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            element.textContent = characters.join('');
            return;
        }

        for (let end = chunkSize; end < characters.length; end += chunkSize) {
            element.textContent = characters.slice(0, end).join('');

            if (end % (chunkSize * 6) === 0) {
                const elementRect = element.getBoundingClientRect();
                if (elementRect.bottom > window.innerHeight - 80) {
                    window.scrollBy({
                        top: Math.min(elementRect.bottom - window.innerHeight + 100, 240),
                        behavior: 'smooth'
                    });
                }
            }

            await new Promise(resolve => setTimeout(resolve, interval));
        }

        element.textContent = characters.join('');
    }

    // 添加一个通用的显示按钮函数
    function showButton(buttonId, delay = 500) {
        setTimeout(() => {
            const button = document.getElementById(buttonId);
            button.classList.remove('hidden');
            
            // 检查按钮是否在视口内
            const buttonRect = button.getBoundingClientRect();
            if (buttonRect.bottom > window.innerHeight) {
                const scrollOffset = buttonRect.bottom - window.innerHeight + 50;
                window.scrollBy({
                    top: scrollOffset,
                    behavior: 'smooth'
                });
            }
        }, delay);
    }

    // 添加全局错误处理
    window.addEventListener('error', function(event) {
        console.error('全局错误:', event.error);
    });

    // 添加按钮状态检查函数
    function checkButtonVisibility(buttonId) {
        const button = document.getElementById(buttonId);
        if (button && button.classList.contains('hidden')) {
            console.warn(`按钮 ${buttonId} 被隐藏，尝试显示`);
            button.classList.remove('hidden');
            button.style.display = 'block';
        }
    }

});
