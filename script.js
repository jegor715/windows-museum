document.addEventListener('DOMContentLoaded', () => {
    // 1. Управление меню "Пуск"
    const startButton = document.getElementById('start-button');
    const startMenu = document.getElementById('start-menu');

    // Переключение видимости меню "Пуск"
    startButton.addEventListener('click', (event) => {
        event.stopPropagation(); // Остановить всплытие, чтобы не закрылось сразу от click на body
        startMenu.style.display = (startMenu.style.display === 'block') ? 'none' : 'block';
        // Имитация нажатой кнопки
        startButton.style.borderColor = (startMenu.style.display === 'block') 
            ? '#808080 #fff #fff #808080' 
            : '#fff #808080 #808080 #fff';
    });

    // Скрытие меню "Пуск" при клике в любом другом месте
    document.addEventListener('click', () => {
        if (startMenu.style.display === 'block') {
            startMenu.style.display = 'none';
            startButton.style.borderColor = '#fff #808080 #808080 #fff'; // Возврат к не нажатому виду
        }
    });

    // 2. Управление окнами (открытие, закрытие, перетаскивание)

    const desktop = document.getElementById('desktop');
    let highestZIndex = 50; // Начальный z-index для окон

    // Открытие окна по клику на значок или пункт меню
    document.querySelectorAll('.icon, .menu-item').forEach(item => {
        item.addEventListener('dblclick', openWindow);
        if (item.classList.contains('menu-item') && item.hasAttribute('data-window-target')) {
             // Для меню, кликнем один раз
             item.addEventListener('click', openWindow);
        }
    });

    function openWindow(event) {
        // Убедимся, что это был двойной клик или клик по меню
        if (event.type === 'dblclick' || event.currentTarget.classList.contains('menu-item')) {
            const targetId = event.currentTarget.getAttribute('data-window-target');
            if (targetId) {
                const targetWindow = document.getElementById(targetId);
                if (targetWindow) {
                    targetWindow.classList.remove('hidden');
                    bringWindowToFront(targetWindow);
                }
            }
        }
        // Закрыть меню "Пуск", если клик был на пункт меню
        if (event.currentTarget.classList.contains('menu-item')) {
            startMenu.style.display = 'none';
            startButton.style.borderColor = '#fff #808080 #808080 #fff';
        }
    }

    // Закрытие окна
    document.querySelectorAll('.close-button').forEach(button => {
        button.addEventListener('click', (event) => {
            // Ищем ближайшего родителя с классом 'window' и скрываем его
            event.target.closest('.window').classList.add('hidden');
        });
    });

    // Функция, которая делает окно активным (выводит на передний план)
    function bringWindowToFront(windowElement) {
        highestZIndex++;
        windowElement.style.zIndex = highestZIndex;
    }

    // 3. Перетаскивание окон (Draggable)

    document.querySelectorAll('.window').forEach(windowEl => {
        const titleBar = windowEl.querySelector('.title-bar');
        
        // Клик на окно или его заголовок делает его активным
        windowEl.addEventListener('mousedown', () => bringWindowToFront(windowEl));

        let isDragging = false;
        let offset = { x: 0, y: 0 };

        titleBar.addEventListener('mousedown', (e) => {
            isDragging = true;
            bringWindowToFront(windowEl); // Делаем окно активным при начале перетаскивания

            // Рассчитываем смещение клика внутри заголовка
            offset.x = e.clientX - windowEl.offsetLeft;
            offset.y = e.clientY - windowEl.offsetTop;

            // Изменяем курсор
            titleBar.style.cursor = 'grabbing';
        });

        document.addEventListener('mousemove', (e) => {
            if (!isDragging) return;

            // Вычисляем новые координаты окна
            let newX = e.clientX - offset.x;
            let newY = e.clientY - offset.y;

            // Ограничения (чтобы окно не уехало за пределы)
            newX = Math.max(0, Math.min(newX, desktop.offsetWidth - windowEl.offsetWidth));
            newY = Math.max(0, Math.min(newY, desktop.offsetHeight - windowEl.offsetHeight - 28)); // -28 для панели задач

            windowEl.style.left = newX + 'px';
            windowEl.style.top = newY + 'px';
        });

        document.addEventListener('mouseup', () => {
            isDragging = false;
            titleBar.style.cursor = 'grab';
        });
    });
    
    // 4. Обновление времени на панели задач
    const taskbarTime = document.getElementById('taskbar-time');
    function updateTime() {
        const now = new Date();
        const hours = String(now.getHours()).padStart(2, '0');
        const minutes = String(now.getMinutes()).padStart(2, '0');
        taskbarTime.textContent = `${hours}:${minutes} PM`; // Условно оставляем PM, для стиля
    }
    updateTime(); // Устанавливаем время сразу
    setInterval(updateTime, 60000); // Обновляем каждую минуту
});


