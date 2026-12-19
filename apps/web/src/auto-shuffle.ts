import {shuffleBoard,validMoves,type Board} from '@diamond/shared';
export type Playability={board:Board;state:'ready'|'shuffled'|'blocked'};
/** Uses the same deterministic shuffle and seed as the game/replay flow. Never destroys obstacles or pets. */
export function ensurePlayable(board:Board,seed:number,allowPet:boolean):Playability{
 if(validMoves(board,allowPet).length)return {board,state:'ready'};
 const shuffled=shuffleBoard(board,seed,allowPet);
 return shuffled?{board:shuffled,state:'shuffled'}:{board,state:'blocked'};
}
