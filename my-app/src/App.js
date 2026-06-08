import React, { useState } from 'react';
import './App.css';

function App() {
  const [items, setItems] = useState([
    { 
      id: 1, 
      length: '', 
      width: '', 
      polishCorners: [],
      hasHob: false, 
      hobType: 'standard', 
      hasSink: false, 
      sinkType: 'overmount',
      sinkInstallType: 'overmount', // тип монтажа мойки (отдельно от выреза)
      hasReinforcement: false,
      hasExtras: false,
      extrasCount: 1,
      hasSeam: false,
      hasH40: false,               // H-40 (борт с зашивкой)
      hasSimpleBoard: false,       // простой борт (без зашивки)
      boardLength: '',             // длина борта в метрах
      measurementType: 'standard',
      installationArea: ''
    }
  ]);
  const [nextId, setNextId] = useState(2);
  const [totalPrice, setTotalPrice] = useState(null);
  const [priceSettingsOpen, setPriceSettingsOpen] = useState(false);
  
  // Настраиваемые цены
  const [prices, setPrices] = useState({
    cutPerMeter: 10,
    polishPerMeter: 25,
    hobStandard: 35,
    hobFlush: 160,
    sinkOvermount: 35,
    sinkUndermount: 100,
    sinkRoundOval: 120,
    sinkInstallOvermount: 15,      // монтаж мойки накладной
    sinkInstallUndermount: 25,     // монтаж мойки нижнего монтажа
    reinforcement: 20,
    extras: 10,
    seam: 50,                      // шов/подгонка (изменено с 20 на 50)
    measurementStandard: 35,
    measurementLarge: 50,
    installationStandard: 35,
    installationNarrow: 17,
    h40Percent: 35,                // процент для H-40 (35%)
    simpleBoard: 40,               // простой борт ($/метр)
    deliveryUpTo2m: 30,            // доставка до 2 метров
    deliveryOver2m: 60             // доставка свыше 2 метров
  });

  const updatePrice = (key, value) => {
    const numValue = parseFloat(value);
    if (!isNaN(numValue) && numValue >= 0) {
      setPrices({ ...prices, [key]: numValue });
    } else if (value === '') {
      setPrices({ ...prices, [key]: '' });
    }
    setTotalPrice(null);
  };

  const addItem = () => {
    setItems([...items, { 
      id: nextId, 
      length: '', 
      width: '', 
      polishCorners: [],
      hasHob: false,
      hobType: 'standard',
      hasSink: false,
      sinkType: 'overmount',
      sinkInstallType: 'overmount',
      hasReinforcement: false,
      hasExtras: false,
      extrasCount: 1,
      hasSeam: false,
      hasH40: false,
      hasSimpleBoard: false,
      boardLength: '',
      measurementType: 'standard',
      installationArea: ''
    }]);
    setNextId(nextId + 1);
    setTotalPrice(null);
  };

  const removeItem = (id) => {
    if (items.length === 1) return;
    setItems(items.filter(item => item.id !== id));
    setTotalPrice(null);
  };

  const updateItem = (id, field, value) => {
    setItems(items.map(item => 
      item.id === id ? { ...item, [field]: value } : item
    ));
    setTotalPrice(null);
  };

  const togglePolishCorner = (id, cornerId) => {
    setItems(items.map(item => {
      if (item.id === id) {
        const current = item.polishCorners || [];
        const newCorners = current.includes(cornerId)
          ? current.filter(c => c !== cornerId)
          : [...current, cornerId];
        return { ...item, polishCorners: newCorners };
      }
      return item;
    }));
    setTotalPrice(null);
  };

  const calculateArea = (lengthMm, widthMm) => {
    if (!lengthMm || !widthMm) return 0;
    return (lengthMm * widthMm) / 1000000;
  };

  const calculateInstallationPrice = (area, widthMm) => {
    if (!area || area === 0) return 0;
    if (widthMm <= 300) {
      return area * prices.installationNarrow;
    }
    return area * prices.installationStandard;
  };

  const calculateFabricationCost = (cutPrice, polishPrice, hobPrice, sinkPrice, reinforcementPrice, extrasPrice, seamPrice) => {
    return cutPrice + polishPrice + hobPrice + sinkPrice + reinforcementPrice + extrasPrice + seamPrice;
  };

  const calculatePrice = () => {
    let isValid = true;
    let totalPerimeterMm = 0;
    let totalArea = 0;
    let details = [];
    
    for (const item of items) {
      const len = parseFloat(item.length);
      const wid = parseFloat(item.width);
      const polishCorners = item.polishCorners || [];
      
      if (isNaN(len) || isNaN(wid) || len <= 0 || wid <= 0) {
        isValid = false;
        break;
      }
      
      const perimeterMm = (len + wid) * 2;
      totalPerimeterMm += perimeterMm;
      
      const area = calculateArea(len, wid);
      totalArea += area;
      
      const perimeterM = perimeterMm / 1000;
      const cutPrice = perimeterM * (prices.cutPerMeter || 0);
      
      let polishLengthM = 0;
      const hasTop = polishCorners.includes('top');
      const hasBottom = polishCorners.includes('bottom');
      const hasLeft = polishCorners.includes('left');
      const hasRight = polishCorners.includes('right');
      
      if (hasTop) polishLengthM += len / 1000;
      if (hasBottom) polishLengthM += len / 1000;
      if (hasLeft) polishLengthM += wid / 1000;
      if (hasRight) polishLengthM += wid / 1000;
      
      const polishPrice = polishLengthM * (prices.polishPerMeter || 0);
      
      let hobPrice = 0;
      let hobTypeName = '';
      if (item.hasHob) {
        hobPrice = item.hobType === 'standard' ? (prices.hobStandard || 0) : (prices.hobFlush || 0);
        hobTypeName = item.hobType === 'standard' ? 'обычная' : 'заподлицо';
      }
      
      let sinkPrice = 0;
      let sinkTypeName = '';
      if (item.hasSink) {
        if (item.sinkType === 'overmount') {
          sinkPrice = prices.sinkOvermount || 0;
          sinkTypeName = 'накладная';
        } else if (item.sinkType === 'undermount') {
          sinkPrice = prices.sinkUndermount || 0;
          sinkTypeName = 'нижнего монтажа';
        } else {
          sinkPrice = prices.sinkRoundOval || 0;
          sinkTypeName = 'круг/овал';
        }
      }
      
      // Отдельный монтаж мойки
      let sinkInstallPrice = 0;
      let sinkInstallTypeName = '';
      if (item.hasSink) {
        if (item.sinkInstallType === 'overmount') {
          sinkInstallPrice = prices.sinkInstallOvermount || 0;
          sinkInstallTypeName = 'накладная';
        } else {
          sinkInstallPrice = prices.sinkInstallUndermount || 0;
          sinkInstallTypeName = 'нижнего монтажа';
        }
      }
      
      const reinforcementPrice = item.hasReinforcement ? (prices.reinforcement || 0) : 0;
      const extrasPrice = item.hasExtras ? ((prices.extras || 0) * (item.extrasCount || 1)) : 0;
      const seamPrice = item.hasSeam ? (prices.seam || 0) : 0;
      const measurementPrice = item.measurementType === 'standard' ? (prices.measurementStandard || 0) : (prices.measurementLarge || 0);
      const installationPrice = calculateInstallationPrice(area, wid);
      
      // Расчёт стоимости изготовления (без H-40 и бортов)
      let fabricationCost = calculateFabricationCost(cutPrice, polishPrice, hobPrice, sinkPrice, reinforcementPrice, extrasPrice, seamPrice);
      
      // H-40: добавляем процент к сумме изготовления
      let h40Price = 0;
      if (item.hasH40) {
        h40Price = fabricationCost * (prices.h40Percent / 100);
      }
      
      // Простой борт (без зашивки)
      let simpleBoardPrice = 0;
      if (item.hasSimpleBoard) {
        const boardLen = parseFloat(item.boardLength);
        if (!isNaN(boardLen) && boardLen > 0) {
          simpleBoardPrice = boardLen * (prices.simpleBoard || 0);
        }
      }
      
      // Доставка
      let deliveryPrice = 0;
      const maxDimension = Math.max(len, wid) / 1000; // максимальный размер в метрах
      if (maxDimension <= 2) {
        deliveryPrice = prices.deliveryUpTo2m || 0;
      } else {
        deliveryPrice = prices.deliveryOver2m || 0;
      }
      
      const itemTotal = fabricationCost + h40Price + simpleBoardPrice + sinkInstallPrice + measurementPrice + installationPrice + deliveryPrice;
      
      details.push({
        id: item.id,
        length: len,
        width: wid,
        area: area,
        perimeter: perimeterMm,
        cutPrice,
        polishPrice,
        polishCorners,
        polishLengthM,
        hasHob: item.hasHob,
        hobPrice,
        hobTypeName,
        hasSink: item.hasSink,
        sinkPrice,
        sinkTypeName,
        sinkInstallPrice,
        sinkInstallTypeName,
        hasReinforcement: item.hasReinforcement,
        reinforcementPrice,
        hasExtras: item.hasExtras,
        extrasCount: item.extrasCount || 1,
        extrasPrice,
        hasSeam: item.hasSeam,
        seamPrice,
        hasH40: item.hasH40,
        h40Price,
        hasSimpleBoard: item.hasSimpleBoard,
        simpleBoardPrice,
        boardLength: item.boardLength,
        measurementType: item.measurementType,
        measurementPrice,
        installationPrice,
        deliveryPrice,
        maxDimension: maxDimension,
        fabricationCost,
        itemTotal
      });
    }
    
    if (!isValid) {
      setTotalPrice(null);
      return;
    }
    
    const cutTotal = details.reduce((sum, d) => sum + d.cutPrice, 0);
    const polishTotal = details.reduce((sum, d) => sum + d.polishPrice, 0);
    const hobTotal = details.reduce((sum, d) => sum + d.hobPrice, 0);
    const sinkTotal = details.reduce((sum, d) => sum + d.sinkPrice, 0);
    const sinkInstallTotal = details.reduce((sum, d) => sum + d.sinkInstallPrice, 0);
    const reinforcementTotal = details.reduce((sum, d) => sum + d.reinforcementPrice, 0);
    const extrasTotal = details.reduce((sum, d) => sum + d.extrasPrice, 0);
    const seamTotal = details.reduce((sum, d) => sum + d.seamPrice, 0);
    const h40Total = details.reduce((sum, d) => sum + d.h40Price, 0);
    const simpleBoardTotal = details.reduce((sum, d) => sum + d.simpleBoardPrice, 0);
    const measurementTotal = details.reduce((sum, d) => sum + d.measurementPrice, 0);
    const installationTotal = details.reduce((sum, d) => sum + d.installationPrice, 0);
    const deliveryTotal = details.reduce((sum, d) => sum + d.deliveryPrice, 0);
    const total = details.reduce((sum, d) => sum + d.itemTotal, 0);
    
    setTotalPrice({
      total,
      cutTotal,
      polishTotal,
      hobTotal,
      sinkTotal,
      sinkInstallTotal,
      reinforcementTotal,
      extrasTotal,
      seamTotal,
      h40Total,
      simpleBoardTotal,
      measurementTotal,
      installationTotal,
      deliveryTotal,
      totalArea,
      perimeter: totalPerimeterMm,
      details
    });
  };

  const getPolishCornersText = (corners) => {
    if (!corners || corners.length === 0) return 'не выбрано';
    const labels = {
      top: 'передняя',
      bottom: 'задняя',
      left: 'левая',
      right: 'правая'
    };
    return corners.map(c => labels[c]).join(', ');
  };

  return (
    <div className="App">
      <div className="calculator-container">
        <h1 className="title">Калькулятор расчета изделий</h1>
        
        {/* Настройка цен - сворачиваемый блок */}
        <div className="price-settings-wrapper">
          <button className="price-settings-toggle" onClick={() => setPriceSettingsOpen(!priceSettingsOpen)}>
            <span className="toggle-icon">{priceSettingsOpen ? '▼' : '▶'}</span>
            Настройка цен
            <span className="toggle-hint">{priceSettingsOpen ? 'Свернуть' : 'Развернуть'}</span>
          </button>
          
          {priceSettingsOpen && (
            <div className="price-settings">
              <div className="price-category">
                <h3 className="price-category-title">🔧 Основные услуги</h3>
                <div className="price-row"><label>Распил ($/пог.м)</label><input type="number" value={prices.cutPerMeter} onChange={(e) => updatePrice('cutPerMeter', e.target.value)} step="0.5" min="0" className="price-input" /></div>
                <div className="price-row"><label>Полировка ($/пог.м)</label><input type="number" value={prices.polishPerMeter} onChange={(e) => updatePrice('polishPerMeter', e.target.value)} step="0.5" min="0" className="price-input" /></div>
                <div className="price-row"><label>Шов / Подгонка ($)</label><input type="number" value={prices.seam} onChange={(e) => updatePrice('seam', e.target.value)} step="5" min="0" className="price-input" /></div>
              </div>

              <div className="price-category">
                <h3 className="price-category-title">🍳 Варочная панель</h3>
                <div className="price-row"><label>Обычная ($)</label><input type="number" value={prices.hobStandard} onChange={(e) => updatePrice('hobStandard', e.target.value)} step="5" min="0" className="price-input" /></div>
                <div className="price-row"><label>Заподлицо ($)</label><input type="number" value={prices.hobFlush} onChange={(e) => updatePrice('hobFlush', e.target.value)} step="5" min="0" className="price-input" /></div>
              </div>

              <div className="price-category">
                <h3 className="price-category-title">🚰 Мойка (вырез)</h3>
                <div className="price-row"><label>Накладная ($)</label><input type="number" value={prices.sinkOvermount} onChange={(e) => updatePrice('sinkOvermount', e.target.value)} step="5" min="0" className="price-input" /></div>
                <div className="price-row"><label>Нижнего монтажа ($)</label><input type="number" value={prices.sinkUndermount} onChange={(e) => updatePrice('sinkUndermount', e.target.value)} step="5" min="0" className="price-input" /></div>
                <div className="price-row"><label>Круг / Овал ($)</label><input type="number" value={prices.sinkRoundOval} onChange={(e) => updatePrice('sinkRoundOval', e.target.value)} step="5" min="0" className="price-input" /></div>
                <div className="price-row"><label>Монтаж мойки накладной ($)</label><input type="number" value={prices.sinkInstallOvermount} onChange={(e) => updatePrice('sinkInstallOvermount', e.target.value)} step="5" min="0" className="price-input" /></div>
                <div className="price-row"><label>Монтаж мойки нижнего монтажа ($)</label><input type="number" value={prices.sinkInstallUndermount} onChange={(e) => updatePrice('sinkInstallUndermount', e.target.value)} step="5" min="0" className="price-input" /></div>
              </div>

              <div className="price-category">
                <h3 className="price-category-title">➕ Дополнительные услуги</h3>
                <div className="price-row"><label>Усиление креплениями ($)</label><input type="number" value={prices.reinforcement} onChange={(e) => updatePrice('reinforcement', e.target.value)} step="5" min="0" className="price-input" /></div>
                <div className="price-row"><label>Углы/радиусы/уши/отверстия/розетки ($/шт)</label><input type="number" value={prices.extras} onChange={(e) => updatePrice('extras', e.target.value)} step="5" min="0" className="price-input" /></div>
                <div className="price-row"><label>H-40 (% от стоимости изготовления)</label><input type="number" value={prices.h40Percent} onChange={(e) => updatePrice('h40Percent', e.target.value)} step="1" min="0" className="price-input" /></div>
                <div className="price-row"><label>Простой борт ($/пог.м)</label><input type="number" value={prices.simpleBoard} onChange={(e) => updatePrice('simpleBoard', e.target.value)} step="5" min="0" className="price-input" /></div>
              </div>

              <div className="price-category">
                <h3 className="price-category-title">📏 Замер и монтаж</h3>
                <div className="price-row"><label>Замер обычный ($)</label><input type="number" value={prices.measurementStandard} onChange={(e) => updatePrice('measurementStandard', e.target.value)} step="5" min="0" className="price-input" /></div>
                <div className="price-row"><label>Замер большой ($)</label><input type="number" value={prices.measurementLarge} onChange={(e) => updatePrice('measurementLarge', e.target.value)} step="5" min="0" className="price-input" /></div>
                <div className="price-row"><label>Монтаж столешницы ($/м²)</label><input type="number" value={prices.installationStandard} onChange={(e) => updatePrice('installationStandard', e.target.value)} step="5" min="0" className="price-input" /></div>
                <div className="price-row"><label>Монтаж (ширина до 300 мм) ($/м²)</label><input type="number" value={prices.installationNarrow} onChange={(e) => updatePrice('installationNarrow', e.target.value)} step="5" min="0" className="price-input" /></div>
              </div>

              <div className="price-category">
                <h3 className="price-category-title">🚚 Доставка</h3>
                <div className="price-row"><label>Доставка до 2х метров ($)</label><input type="number" value={prices.deliveryUpTo2m} onChange={(e) => updatePrice('deliveryUpTo2m', e.target.value)} step="5" min="0" className="price-input" /></div>
                <div className="price-row"><label>Доставка свыше 2х метров ($)</label><input type="number" value={prices.deliveryOver2m} onChange={(e) => updatePrice('deliveryOver2m', e.target.value)} step="5" min="0" className="price-input" /></div>
              </div>
            </div>
          )}
        </div>
        
        {items.map((item) => {
          const polishCorners = item.polishCorners || [];
          const area = calculateArea(item.length, item.width);
          const installationPricePreview = calculateInstallationPrice(area, item.width);
          const maxDimension = (Math.max(parseFloat(item.length) || 0, parseFloat(item.width) || 0) / 1000);
          
          // Предварительный расчёт стоимости изготовления для отображения H-40
          let previewFabricationCost = 0;
          if (item.length && item.width) {
            const len = parseFloat(item.length);
            const wid = parseFloat(item.width);
            const perimeterM = ((len + wid) * 2) / 1000;
            const cutPreview = perimeterM * prices.cutPerMeter;
            let polishLen = 0;
            if (item.polishCorners?.includes('top')) polishLen += len / 1000;
            if (item.polishCorners?.includes('bottom')) polishLen += len / 1000;
            if (item.polishCorners?.includes('left')) polishLen += wid / 1000;
            if (item.polishCorners?.includes('right')) polishLen += wid / 1000;
            const polishPreview = polishLen * prices.polishPerMeter;
            const hobPreview = item.hasHob ? (item.hobType === 'standard' ? prices.hobStandard : prices.hobFlush) : 0;
            const sinkPreview = item.hasSink ? (item.sinkType === 'overmount' ? prices.sinkOvermount : (item.sinkType === 'undermount' ? prices.sinkUndermount : prices.sinkRoundOval)) : 0;
            const reinforcementPreview = item.hasReinforcement ? prices.reinforcement : 0;
            const extrasPreview = item.hasExtras ? (prices.extras * (item.extrasCount || 1)) : 0;
            const seamPreview = item.hasSeam ? prices.seam : 0;
            previewFabricationCost = cutPreview + polishPreview + hobPreview + sinkPreview + reinforcementPreview + extrasPreview + seamPreview;
          }
          
          return (
            <div key={item.id} className="item-card">
              <div className="item-header">
                <span className="item-title">Изделие {item.id}</span>
                {items.length > 1 && (<button className="remove-btn" onClick={() => removeItem(item.id)}>✕</button>)}
              </div>
              
              <div className="input-group">
                <label>Длина (мм)</label>
                <input type="number" value={item.length} onChange={(e) => updateItem(item.id, 'length', e.target.value)} placeholder="Введите длину, мм" step="1" />
              </div>
              
              <div className="input-group">
                <label>Ширина (мм)</label>
                <input type="number" value={item.width} onChange={(e) => updateItem(item.id, 'width', e.target.value)} placeholder="Введите ширину, мм" step="1" />
              </div>
              
              <div className="input-group">
                <label>Полировка сторон</label>
                <div className="polish-visual">
                  <div className="polish-rectangle">
                    <button type="button" className={`polish-side top ${polishCorners.includes('top') ? 'active' : ''}`} onClick={() => togglePolishCorner(item.id, 'top')}>
                      Передняя сторона <span className="side-length">{item.length ? `${item.length} мм` : '—'}</span>
                    </button>
                    <div className="polish-middle">
                      <button type="button" className={`polish-side left ${polishCorners.includes('left') ? 'active' : ''}`} onClick={() => togglePolishCorner(item.id, 'left')}>
                        Левая <span className="side-length">{item.width ? `${item.width} мм` : '—'}</span>
                      </button>
                      <div className="polish-center">Изделие</div>
                      <button type="button" className={`polish-side right ${polishCorners.includes('right') ? 'active' : ''}`} onClick={() => togglePolishCorner(item.id, 'right')}>
                        Правая <span className="side-length">{item.width ? `${item.width} мм` : '—'}</span>
                      </button>
                    </div>
                    <button type="button" className={`polish-side bottom ${polishCorners.includes('bottom') ? 'active' : ''}`} onClick={() => togglePolishCorner(item.id, 'bottom')}>
                      Задняя сторона <span className="side-length">{item.length ? `${item.length} мм` : '—'}</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Варочная панель */}
              <div className="input-group option-group">
                <label className="checkbox-label">
                  <input type="checkbox" checked={item.hasHob} onChange={(e) => updateItem(item.id, 'hasHob', e.target.checked)} />
                  <span>Вырез под варочную панель</span>
                </label>
                {item.hasHob && (
                  <div className="radio-group">
                    <label className="radio-label"><input type="radio" name={`hobType-${item.id}`} value="standard" checked={item.hobType === 'standard'} onChange={(e) => updateItem(item.id, 'hobType', e.target.value)} /><span>Обычная ({prices.hobStandard}$)</span></label>
                    <label className="radio-label"><input type="radio" name={`hobType-${item.id}`} value="flush" checked={item.hobType === 'flush'} onChange={(e) => updateItem(item.id, 'hobType', e.target.value)} /><span>Заподлицо ({prices.hobFlush}$)</span></label>
                  </div>
                )}
              </div>

              {/* Мойка */}
              <div className="input-group option-group">
                <label className="checkbox-label">
                  <input type="checkbox" checked={item.hasSink} onChange={(e) => updateItem(item.id, 'hasSink', e.target.checked)} />
                  <span>Вырез под мойку</span>
                </label>
                {item.hasSink && (
                  <>
                    <div className="radio-group">
                      <label className="radio-label"><input type="radio" name={`sinkType-${item.id}`} value="overmount" checked={item.sinkType === 'overmount'} onChange={(e) => updateItem(item.id, 'sinkType', e.target.value)} /><span>Накладная ({prices.sinkOvermount}$)</span></label>
                      <label className="radio-label"><input type="radio" name={`sinkType-${item.id}`} value="undermount" checked={item.sinkType === 'undermount'} onChange={(e) => updateItem(item.id, 'sinkType', e.target.value)} /><span>Нижнего монтажа ({prices.sinkUndermount}$)</span></label>
                      <label className="radio-label"><input type="radio" name={`sinkType-${item.id}`} value="roundOval" checked={item.sinkType === 'roundOval'} onChange={(e) => updateItem(item.id, 'sinkType', e.target.value)} /><span>Круг / Овал ({prices.sinkRoundOval}$)</span></label>
                    </div>
                    <div className="radio-group" style={{ marginTop: 10 }}>
                      <label className="radio-label"><input type="radio" name={`sinkInstall-${item.id}`} value="overmount" checked={item.sinkInstallType === 'overmount'} onChange={(e) => updateItem(item.id, 'sinkInstallType', e.target.value)} /><span>Монтаж накладной ({prices.sinkInstallOvermount}$)</span></label>
                      <label className="radio-label"><input type="radio" name={`sinkInstall-${item.id}`} value="undermount" checked={item.sinkInstallType === 'undermount'} onChange={(e) => updateItem(item.id, 'sinkInstallType', e.target.value)} /><span>Монтаж нижнего монтажа ({prices.sinkInstallUndermount}$)</span></label>
                    </div>
                  </>
                )}
              </div>

              {/* Дополнительные опции */}
              <div className="input-group option-group">
                <label className="checkbox-label"><input type="checkbox" checked={item.hasReinforcement} onChange={(e) => updateItem(item.id, 'hasReinforcement', e.target.checked)} /><span>Усиление креплениями ({prices.reinforcement}$)</span></label>
              </div>

              <div className="input-group option-group">
                <label className="checkbox-label"><input type="checkbox" checked={item.hasExtras} onChange={(e) => updateItem(item.id, 'hasExtras', e.target.checked)} /><span>Углы / Радиусы / Уши / Отверстия / Розетки ({prices.extras}$/шт)</span></label>
                {item.hasExtras && (
                  <div className="extras-count">
                    <label>Количество:</label>
                    <input type="number" min="1" max="99" value={item.extrasCount} onChange={(e) => updateItem(item.id, 'extrasCount', parseInt(e.target.value) || 1)} className="extras-input" />
                    <span className="extras-total"> = {(prices.extras || 0) * (item.extrasCount || 1)} $</span>
                  </div>
                )}
              </div>

              <div className="input-group option-group">
                <label className="checkbox-label"><input type="checkbox" checked={item.hasSeam} onChange={(e) => updateItem(item.id, 'hasSeam', e.target.checked)} /><span>Шов / Подгонка ({prices.seam}$)</span></label>
              </div>

              {/* H-40 и простой борт */}
              <div className="input-group option-group">
                <label className="checkbox-label"><input type="checkbox" checked={item.hasH40} onChange={(e) => updateItem(item.id, 'hasH40', e.target.checked)} /><span>H-40 (борт с зашивкой, +{prices.h40Percent}% к стоимости изготовления)</span></label>
                {item.hasH40 && item.length && item.width && (
                  <div className="h40-info">+ {(previewFabricationCost * prices.h40Percent / 100).toFixed(2)} $</div>
                )}
              </div>

              <div className="input-group option-group">
                <label className="checkbox-label"><input type="checkbox" checked={item.hasSimpleBoard} onChange={(e) => updateItem(item.id, 'hasSimpleBoard', e.target.checked)} /><span>Простой борт (без зашивки, {prices.simpleBoard}$/м)</span></label>
                {item.hasSimpleBoard && (
                  <div className="extras-count">
                    <label>Длина борта (м):</label>
                    <input type="number" step="0.1" min="0" value={item.boardLength} onChange={(e) => updateItem(item.id, 'boardLength', e.target.value)} className="extras-input" placeholder="м" />
                    {item.boardLength && <span className="extras-total"> = {(parseFloat(item.boardLength) * prices.simpleBoard).toFixed(2)} $</span>}
                  </div>
                )}
              </div>

              {/* Замер */}
              <div className="input-group option-group">
                <label className="option-label">Замер</label>
                <div className="radio-group">
                  <label className="radio-label"><input type="radio" name={`measurement-${item.id}`} value="standard" checked={item.measurementType === 'standard'} onChange={(e) => updateItem(item.id, 'measurementType', e.target.value)} /><span>Обычный ({prices.measurementStandard}$)</span></label>
                  <label className="radio-label"><input type="radio" name={`measurement-${item.id}`} value="large" checked={item.measurementType === 'large'} onChange={(e) => updateItem(item.id, 'measurementType', e.target.value)} /><span>Большой ({prices.measurementLarge}$)</span></label>
                </div>
              </div>

              {/* Монтаж */}
              <div className="input-group option-group">
                <label className="option-label">Монтаж столешницы</label>
                {item.length && item.width ? (
                  <div className="installation-info">
                    <p>Площадь: <strong>{area.toFixed(3)} м²</strong></p>
                    <p>Ширина: <strong>{item.width} мм</strong> {item.width <= 300 ? '(до 300 мм)' : '(более 300 мм)'}</p>
                    <p>Стоимость монтажа: <strong>{installationPricePreview.toFixed(2)} $</strong></p>
                  </div>
                ) : (
                  <p className="installation-info">Введите размеры для расчёта монтажа</p>
                )}
              </div>

              {/* Доставка */}
              <div className="input-group option-group">
                <label className="option-label">Доставка</label>
                {item.length && item.width ? (
                  <div className="delivery-info">
                    <p>Максимальный размер: <strong>{maxDimension.toFixed(1)} м</strong></p>
                    <p>Стоимость доставки: <strong>{maxDimension <= 2 ? prices.deliveryUpTo2m : prices.deliveryOver2m} $</strong></p>
                  </div>
                ) : (
                  <p className="delivery-info">Введите размеры для расчёта доставки</p>
                )}
              </div>
            </div>
          );
        })}
        
        <button className="add-item-btn" onClick={addItem}>+ Добавить изделие</button>
        <button className="calculate-btn" onClick={calculatePrice}>Рассчитать стоимость</button>
        
        {totalPrice !== null && (
          <div className="result">
            <div className="result-summary">
              <p>Общая стоимость: <span>{totalPrice.total.toFixed(2)} $</span></p>
              <div className="result-breakdown">
                <p>Распил: <span>{totalPrice.cutTotal.toFixed(2)} $</span></p>
                <p>Полировка: <span>{totalPrice.polishTotal.toFixed(2)} $</span></p>
                {totalPrice.hobTotal > 0 && <p>Варочные панели: <span>{totalPrice.hobTotal.toFixed(2)} $</span></p>}
                {totalPrice.sinkTotal > 0 && <p>Вырезы под мойки: <span>{totalPrice.sinkTotal.toFixed(2)} $</span></p>}
                {totalPrice.sinkInstallTotal > 0 && <p>Монтаж моек: <span>{totalPrice.sinkInstallTotal.toFixed(2)} $</span></p>}
                {totalPrice.reinforcementTotal > 0 && <p>Усиление: <span>{totalPrice.reinforcementTotal.toFixed(2)} $</span></p>}
                {totalPrice.extrasTotal > 0 && <p>Доп. вырезы: <span>{totalPrice.extrasTotal.toFixed(2)} $</span></p>}
                {totalPrice.seamTotal > 0 && <p>Шов/подгонка: <span>{totalPrice.seamTotal.toFixed(2)} $</span></p>}
                {totalPrice.h40Total > 0 && <p>H-40: <span>{totalPrice.h40Total.toFixed(2)} $</span></p>}
                {totalPrice.simpleBoardTotal > 0 && <p>Простой борт: <span>{totalPrice.simpleBoardTotal.toFixed(2)} $</span></p>}
                {totalPrice.measurementTotal > 0 && <p>Замер: <span>{totalPrice.measurementTotal.toFixed(2)} $</span></p>}
                {totalPrice.installationTotal > 0 && <p>Монтаж: <span>{totalPrice.installationTotal.toFixed(2)} $</span></p>}
                {totalPrice.deliveryTotal > 0 && <p>Доставка: <span>{totalPrice.deliveryTotal.toFixed(2)} $</span></p>}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;