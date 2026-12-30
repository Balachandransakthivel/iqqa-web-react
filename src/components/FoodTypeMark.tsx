import React from 'react';
import { FoodType } from '../types';

export const FoodTypeMark: React.FC<{ type: FoodType }> = ({ type }) => {
  const color =
    type === 'veg' ? '#3B6D11' : type === 'egg' ? '#EF9F27' : '#A32D2D';

  return (
    <span
      className={`food-type-mark ${type}`}
      title={
        type === 'veg' ? 'Vegetarian' : type === 'egg' ? 'Contains egg' : 'Non-vegetarian'
      }
    >
      {type === 'nonVeg' ? (
        <span
          style={{
            width: 0,
            height: 0,
            borderLeft: '4px solid transparent',
            borderRight: '4px solid transparent',
            borderBottom: `6px solid ${color}`,
          }}
        />
      ) : (
        <span
          style={{
            width: 6,
            height: 6,
            borderRadius: '50%',
            backgroundColor: color,
          }}
        />
      )}
    </span>
  );
};
