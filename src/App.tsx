import { useState, useEffect, useRef } from 'react'
import './App.css'

interface Box {
  id: number
  color: 'red' | 'green'
}

const App = () => {
  const [inputValue, setInputValue] = useState('')
  const [boxes, setBoxes] = useState<Box[]>([])
  const [clickOrder, setClickOrder] = useState<number[]>([])
  const [error, setError] = useState('')
  const [isReverting, setIsReverting] = useState(false)
  const revertTriggeredRef = useRef(false)

  const getCShapeLayout = (n: number): number[][] => {
    if (n < 5) return []
    
    const layout: number[][] = []
    let boxId = 0

    const topBottomSize = Math.max(2, Math.floor(n / 3))
    const middleSize = n - (topBottomSize * 2)
    
    const topRow: number[] = []
    for (let i = 0; i < topBottomSize && boxId < n; i++) {
      topRow.push(boxId++)
    }
    if (topRow.length > 0) layout.push(topRow)
    
    for (let i = 0; i < middleSize && boxId < n; i++) {
      layout.push([boxId++])
    }
    
    const bottomRow: number[] = []
    for (let i = 0; i < topBottomSize && boxId < n; i++) {
      bottomRow.push(boxId++)
    }
    if (bottomRow.length > 0) layout.push(bottomRow)
    
    return layout
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value
    setInputValue(value)
    setError('')
    
    if (value === '') {
      setBoxes([])
      return
    }
    
    const num = parseInt(value, 10)
    
    if (isNaN(num)) {
      setError('Please enter a valid number')
      setBoxes([])
      return
    }
    
    if (num < 5 || num > 25) {
      setError('Number must be between 5 and 25 (inclusive)')
      setBoxes([])
      return
    }
    
    const newBoxes: Box[] = Array.from({ length: num }, (_, i) => ({
      id: i,
      color: 'red' as const
    }))
    setBoxes(newBoxes)
    setClickOrder([])
    setIsReverting(false)
    revertTriggeredRef.current = false
  }

  const handleBoxClick = (boxId: number) => {
    if (isReverting) return
    
    setBoxes(prevBoxes => {
      const box = prevBoxes.find(b => b.id === boxId)
      if (!box || box.color === 'green') return prevBoxes
      
      return prevBoxes.map(b => 
        b.id === boxId ? { ...b, color: 'green' as const } : b
      )
    })
    
    setClickOrder(prev => {
      if (prev.includes(boxId)) return prev
      return [...prev, boxId]
    })
  }

  useEffect(() => {
    if (boxes.length === 0 || isReverting || revertTriggeredRef.current) return
    
    const allGreen = boxes.every(box => box.color === 'green')
    
    if (allGreen && clickOrder.length > 0) {
      revertTriggeredRef.current = true
      
      setTimeout(() => {
        setIsReverting(true)
        
        const reverseOrder = [...clickOrder].reverse()
        
        reverseOrder.forEach((id, index) => {
          setTimeout(() => {
            setBoxes(prev => 
              prev.map(b => 
                b.id === id ? { ...b, color: 'red' as const } : b
              )
            )
            
            if (index === reverseOrder.length - 1) {
              setTimeout(() => {
                setClickOrder([])
                setIsReverting(false)
                revertTriggeredRef.current = false
              }, 1000)
            }
          }, index * 1000)
        })
      }, 0)
    }
  }, [boxes, clickOrder, isReverting])

  const layout = getCShapeLayout(boxes.length)

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-center mb-8">Interactive Box Generator</h1>
        
        {/* Input Field */}
        <div className="mb-8">
          <label htmlFor="boxCount" className="block text-sm font-medium text-gray-700 mb-2">
            Enter number of boxes (5-25):
          </label>
          <input
            id="boxCount"
            type="text"
            value={inputValue}
            onChange={handleInputChange}
            placeholder="Enter a number between 5 and 25"
            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
          {error && (
            <p className="mt-2 text-sm text-red-600">{error}</p>
          )}
        </div>

        {/* Boxes Container */}
        {boxes.length > 0 && layout.length > 0 && (
          <div className="flex flex-col items-center gap-2">
            {(() => {
              const maxRowWidth = Math.max(...layout.map(r => r.length))
              const containerWidth = maxRowWidth * 55 // 50px box + 5px gap
              
              return layout.map((row, rowIndex) => (
                <div 
                  key={rowIndex} 
                  className="flex gap-[5px] justify-start" 
                  style={{ width: `${containerWidth}px` }}
                >
                  {row.map((boxId) => {
                    const box = boxes.find(b => b.id === boxId)
                    if (!box) return null
                    
                    return (
                      <div
                        key={box.id}
                        onClick={() => handleBoxClick(box.id)}
                        className={`w-[50px] h-[50px] cursor-pointer transition-colors duration-200 ${
                          box.color === 'red' ? 'bg-red-500' : 'bg-green-500'
                        } ${isReverting ? 'cursor-not-allowed' : 'hover:opacity-80'}`}
                        style={{
                          backgroundColor: box.color === 'red' ? '#ef4444' : '#22c55e'
                        }}
                      />
                    )
                  })}
                </div>
              ))
            })()}
          </div>
        )}

        {/* Status Info */}
        {boxes.length > 0 && (
          <div className="mt-6 text-center text-sm text-gray-600">
            {isReverting ? (
              <p>Reverting boxes to red...</p>
            ) : (
              <p>
                Clicked: {clickOrder.length} / {boxes.length}
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

export default App